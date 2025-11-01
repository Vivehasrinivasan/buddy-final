from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import (
    create_access_token, 
    create_refresh_token,
    jwt_required, 
    get_jwt_identity,
    get_jwt,
    set_access_cookies,
    set_refresh_cookies,
    unset_jwt_cookies
)
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime, timedelta
import logging
import os
import re
from typing import Any, Dict, List, Optional
from uuid import uuid4

from firebase_client import get_user_repository, FirebaseNotConfiguredError

logger = logging.getLogger(__name__)

# Create auth blueprint
auth_bp = Blueprint('auth', __name__)

# In-memory user storage for local fallback (only used when Firebase is unavailable)
users_db = {}

# Token blacklist for logout functionality
token_blacklist = set()

_firestore_repo = None
_firebase_warning_logged = False


def get_firestore_repo():
    """Return the Firestore repository if Firebase is configured."""
    global _firestore_repo, _firebase_warning_logged

    if _firestore_repo is None:
        try:
            repo = get_user_repository()
            print(repo)
            _firestore_repo = repo
            logger.info("Firestore repository initialised successfully")
        except FirebaseNotConfiguredError as exc:
            if not _firebase_warning_logged:
                logger.warning("Firebase not configured: %s", exc)
                _firebase_warning_logged = True
            _firestore_repo = None
    return _firestore_repo


def prepare_user_response(user_record: Dict[str, Any]) -> Dict[str, Any]:
    """Transform user record into response payload for the frontend."""

    raw_children: List[Dict[str, Any]] = user_record.get('children', []) or []
    children: List[Dict[str, Any]] = []
    for child in raw_children:
        child_copy = dict(child)
        child_copy.setdefault('points', child_copy.get('points', 0))
        child_copy.setdefault('lessonsCompleted', child_copy.get('lessonsCompleted', 0))
        child_copy.setdefault('currentStreak', child_copy.get('currentStreak', 0))
        child_copy.setdefault('averageScore', child_copy.get('averageScore', 0))
        child_copy.setdefault('totalTime', child_copy.get('totalTime', 0))
        children.append(child_copy)

    active_child_id = user_record.get('activeChildId')
    if not active_child_id and children:
        active_child_id = children[0].get('id')

    active_child: Optional[Dict[str, Any]] = None
    for child in children:
        is_active = child.get('id') == active_child_id
        child['isActive'] = is_active
        if is_active:
            active_child = child

    if not active_child and children:
        active_child = children[0]
        active_child['isActive'] = True
        active_child_id = active_child.get('id')

    first_name = user_record.get('firstName') or user_record.get('first_name')
    last_name = user_record.get('lastName') or user_record.get('last_name')
    parent_name = user_record.get('name')
    if not parent_name:
        parent_name = ' '.join(filter(None, [first_name, last_name])).strip() or None

    points = user_record.get('points')
    if points is None:
        if active_child:
            points = active_child.get('points', 0)
        else:
            points = sum(child.get('points', 0) for child in children)

    response = {
        'id': user_record['id'],
        'email': user_record.get('email'),
        'isParent': user_record.get('isParent', True),
        'firstName': first_name,
        'lastName': last_name,
        'name': parent_name,
        'children': children,
        'activeChildId': active_child_id,
        'activeChild': active_child,
        'points': points,
        'createdAt': user_record.get('created_at'),
        'lastLogin': user_record.get('last_login'),
        'phone': user_record.get('phone'),
    }

    # Remove sensitive fields if present
    response.pop('password_hash', None)
    return response


def store_user_record(email: str, record: Dict[str, Any], repo=None):
    if repo:
        repo.create_user(record)
        logger.debug("Stored user %s in Firestore", email)
    else:
        users_db[email] = record
        logger.debug("Stored user %s in in-memory datastore", email)


def fetch_user_by_email(email, repo=None):
    if repo:
        user = repo.get_user_by_email(email)
        logger.info(
            "Firestore lookup for email %s returned %s",
            email,
            "hit" if user else "miss",
        )
        return user

    user = users_db.get(email)
    logger.info(
        "Local datastore lookup for email %s returned %s",
        email,
        "hit" if user else "miss",
    )
    return user


def fetch_user_by_id(user_id, repo=None):
    if repo:
        user = repo.get_user_by_id(user_id)
        logger.info(
            "Firestore lookup for id %s returned %s",
            user_id,
            "hit" if user else "miss",
        )
        return user

    for user in users_db.values():
        if str(user['id']) == str(user_id):
            logger.info("Local datastore lookup for id %s returned hit", user_id)
            return user

    logger.info("Local datastore lookup for id %s returned miss", user_id)
    return None


def get_local_user_entry_by_id(user_id: str):
    """Return (email, record) tuple for in-memory datastore."""
    for email, record in users_db.items():
        if str(record.get('id')) == str(user_id):
            return email, record
    return None, None

def validate_email(email):
    """Validate email format"""
    pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    return re.match(pattern, email) is not None

def validate_password(password):
    """Validate password strength"""
    if len(password) < 8:
        return False, "Password must be at least 8 characters long"
    return True, "Valid password"

@auth_bp.route('/signup', methods=['POST', 'OPTIONS'])
def signup():
    """User registration endpoint"""
    if request.method == 'OPTIONS':
        return '', 200
    
    try:
        data = request.get_json() or {}

        # Validate required fields
        required_fields = [
            'parentName',
            'parentEmail',
            'password',
        ]
        for field in required_fields:
            if not data.get(field):
                return jsonify({
                    'success': False,
                    'message': f'{field} is required'
                }), 400

        parent_name = (data['parentName'] or '').strip()
        if len(parent_name) < 2:
            return jsonify({
                'success': False,
                'message': 'parentName must be at least 2 characters long'
            }), 400

        email = data['parentEmail'].lower().strip()
        password = data['password']
        phone_number = data.get('parentPhone', '').strip() or None

        if not validate_email(email):
            return jsonify({
                'success': False,
                'message': 'Invalid email format'
            }), 400

        is_valid, message = validate_password(password)
        if not is_valid:
            return jsonify({
                'success': False,
                'message': message
            }), 400

        repo = get_firestore_repo()
        existing_user = fetch_user_by_email(email, repo)
        if existing_user:
            return jsonify({
                'success': False,
                'message': 'User already exists with this email'
            }), 409

        parent_id = str(uuid4())
        password_hash = generate_password_hash(password)

        name_parts = parent_name.split()
        first_name = name_parts[0] if name_parts else parent_name
        last_name = ' '.join(name_parts[1:]).strip() if len(name_parts) > 1 else None

        new_user = {
            'id': parent_id,
            'email': email,
            'password_hash': password_hash,
            'isParent': True,
            'name': parent_name,
            'firstName': first_name,
            'lastName': last_name,
            'phone': phone_number,
            'created_at': datetime.utcnow().isoformat(),
            'activeChildId': None,
            'children': [],
            'points': 0,
        }

        store_user_record(email, new_user, repo)

        return jsonify({
            'success': True,
            'message': f'Account created for {parent_name}. Please sign in to continue.',
            'data': {
                'user_id': parent_id,
                'email': email
            }
        }), 201
    except Exception as e:
        logger.exception("Signup failed")
        return jsonify({
            'success': False,
            'message': 'Registration failed',
            'error': str(e)
        }), 500

@auth_bp.route('/login', methods=['POST', 'OPTIONS'])
def login():
    """User login endpoint"""
    if request.method == 'OPTIONS':
        return '', 200
    
    try:
        data = request.get_json() or {}
        
        # Validate required fields
        if not data.get('email') or not data.get('password'):
            return jsonify({
                'success': False,
                'message': 'Email and password are required'
            }), 400
        
        email = data['email'].lower().strip()
        password = data['password']
        remember_me = data.get('rememberMe', False)
        
        repo = get_firestore_repo()
        user = fetch_user_by_email(email, repo)
        if not user:
            return jsonify({
                'success': False,
                'message': 'No user exists with this email address',
                'error': 'user_not_found'
            }), 404

        # Verify password
        if not check_password_hash(user['password_hash'], password):
            return jsonify({
                'success': False,
                'message': 'Incorrect password',
                'error': 'invalid_password'
            }), 401
        
        # Create tokens with extended expiry if remember me is checked
        token_expires = timedelta(days=30) if remember_me else timedelta(hours=1)
        access_token = create_access_token(
            identity=str(user['id']), 
            expires_delta=token_expires
        )
        refresh_token = create_refresh_token(identity=str(user['id']))
        user['last_login'] = datetime.utcnow().isoformat()
        if repo:
            repo.update_user(user['id'], {'last_login': user['last_login']})
        else:
            if email in users_db:
                users_db[email]['last_login'] = user['last_login']

        # Prepare user data for frontend (matching existing structure)
        user_data = prepare_user_response(user)
        user_data['rememberMe'] = remember_me

        response = jsonify({
            'success': True,
            'message': 'Welcome back to BuddySign!',
            'data': {
                'user': user_data,
                'session': {
                    'access_token_cookie': current_app.config['JWT_ACCESS_COOKIE_NAME'],
                    'refresh_token_cookie': current_app.config['JWT_REFRESH_COOKIE_NAME'],
                    'remember_me': remember_me
                }
            }
        })
        set_access_cookies(response, access_token)
        set_refresh_cookies(response, refresh_token)
        return response, 200
        
    except Exception as e:
        logger.exception("Login failed")
        return jsonify({
            'success': False,
            'message': 'Login failed',
            'error': str(e)
        }), 500

@auth_bp.route('/verify-token', methods=['POST', 'OPTIONS'])
@jwt_required()
def verify_token():
    """Verify JWT token and return user info"""
    if request.method == 'OPTIONS':
        return '', 200
    
    try:
        current_user_id = get_jwt_identity()
        jti = get_jwt()['jti']
        
        # Check if token is blacklisted
        if jti in token_blacklist:
            return jsonify({
                'success': False,
                'message': 'Token has been revoked'
            }), 401
        
        repo = get_firestore_repo()
        user = fetch_user_by_id(current_user_id, repo)
        if not user:
            return jsonify({
                'success': False,
                'message': 'User not found'
            }), 404
        
        # Prepare user data
        user_data = prepare_user_response(user)
        
        return jsonify({
            'success': True,
            'message': 'Token is valid',
            'data': {
                'user': user_data,
                'token_valid': True
            }
        }), 200
        
    except Exception as e:
        return jsonify({
            'success': False,
            'message': 'Token verification failed',
            'error': str(e)
        }), 500

@auth_bp.route('/refresh', methods=['POST', 'OPTIONS'])
@jwt_required(refresh=True)
def refresh():
    """Refresh access token using refresh token"""
    if request.method == 'OPTIONS':
        return '', 200
    
    try:
        current_user_id = get_jwt_identity()
        
        # Create new access token
        new_access_token = create_access_token(identity=current_user_id)

        response = jsonify({
            'success': True,
            'message': 'Token refreshed successfully',
            'data': {
                'session': {
                    'access_token_cookie': current_app.config['JWT_ACCESS_COOKIE_NAME']
                }
            }
        })
        set_access_cookies(response, new_access_token)
        return response, 200
    except Exception as e:
        return jsonify({
            'success': False,
            'message': 'Token refresh failed',
            'error': str(e)
        }), 500


@auth_bp.route('/settings/verify-password', methods=['POST', 'OPTIONS'])
@jwt_required()
def verify_settings_password():
    """Re-authenticate parent before allowing sensitive settings access."""
    if request.method == 'OPTIONS':
        return '', 200

    data = request.get_json() or {}
    password = (data.get('password') or '').strip()

    if not password:
        return jsonify({
            'success': False,
            'message': 'Password is required'
        }), 400

    current_user_id = get_jwt_identity()
    repo = get_firestore_repo()
    user = fetch_user_by_id(current_user_id, repo)

    if not user:
        return jsonify({
            'success': False,
            'message': 'User not found'
        }), 404

    if not check_password_hash(user['password_hash'], password):
        return jsonify({
            'success': False,
            'message': 'Incorrect password'
        }), 401

    return jsonify({
        'success': True,
        'message': 'Password verified'
    }), 200


@auth_bp.route('/settings/profile', methods=['GET', 'PUT', 'OPTIONS'])
@jwt_required()
def settings_profile():
    """Retrieve or update parent profile details."""
    if request.method == 'OPTIONS':
        return '', 200

    current_user_id = get_jwt_identity()
    repo = get_firestore_repo()
    user = fetch_user_by_id(current_user_id, repo)

    if not user:
        return jsonify({
            'success': False,
            'message': 'User not found'
        }), 404

    if request.method == 'GET':
        profile = {
            'id': user['id'],
            'email': user.get('email'),
            'firstName': user.get('firstName') or user.get('first_name'),
            'lastName': user.get('lastName') or user.get('last_name'),
            'phone': user.get('phone'),
            'activeChildId': user.get('activeChildId'),
            'createdAt': user.get('created_at'),
            'lastLogin': user.get('last_login'),
        }
        return jsonify({'success': True, 'data': profile}), 200

    # Handle profile update
    data = request.get_json() or {}
    updates: Dict[str, Any] = {}

    if 'firstName' in data:
        updates['firstName'] = (data.get('firstName') or '').strip()
    if 'lastName' in data:
        updates['lastName'] = (data.get('lastName') or '').strip()
    if 'phone' in data:
        phone_value = (data.get('phone') or '').strip()
        updates['phone'] = phone_value or None

    if updates:
        full_name = ' '.join(filter(None, [updates.get('firstName', user.get('firstName')), updates.get('lastName', user.get('lastName'))])).strip()
        if full_name:
            updates['name'] = full_name

        if repo:
            repo.update_user(current_user_id, updates)
        else:
            email_key, local_user = get_local_user_entry_by_id(current_user_id)
            if local_user:
                local_user.update(updates)
                if email_key:
                    users_db[email_key] = local_user

    refreshed_user = fetch_user_by_id(current_user_id, repo)
    profile = {
        'id': refreshed_user['id'],
        'email': refreshed_user.get('email'),
        'firstName': refreshed_user.get('firstName') or refreshed_user.get('first_name'),
        'lastName': refreshed_user.get('lastName') or refreshed_user.get('last_name'),
        'phone': refreshed_user.get('phone'),
        'activeChildId': refreshed_user.get('activeChildId'),
        'createdAt': refreshed_user.get('created_at'),
        'lastLogin': refreshed_user.get('last_login'),
    }

    return jsonify({
        'success': True,
        'message': 'Profile updated successfully',
        'data': profile
    }), 200


def _build_child_payload(data: Dict[str, Any]) -> Dict[str, Any]:
    name = (data.get('name') or data.get('childName') or '').strip()
    if not name:
        raise ValueError('Child name is required')

    age_raw = data.get('age')
    age: Optional[int]
    try:
        age = int(age_raw) if age_raw not in (None, '') else None
    except (TypeError, ValueError):
        age = None

    def _normalise_string(field_name: str) -> Optional[str]:
        value = data.get(field_name)
        if value is None:
            return None
        if isinstance(value, str):
            value = value.strip()
            return value or None
        return str(value)

    def _normalise_interests(value: Any) -> List[str]:
        if isinstance(value, str):
            return [item.strip() for item in value.split(',') if item.strip()]
        if isinstance(value, (list, tuple)):
            result: List[str] = []
            for item in value:
                if item and str(item).strip():
                    result.append(str(item).strip())
            return result
        return []

    child_payload: Dict[str, Any] = {
        'id': data.get('id') or str(uuid4()),
        'name': name,
        'age': age,
        'gradeLevel': _normalise_string('gradeLevel'),
        'dateOfBirth': _normalise_string('dateOfBirth'),
        'favoriteColor': _normalise_string('favoriteColor'),
        'interests': _normalise_interests(data.get('interests')),
        'learningNeeds': _normalise_string('learningNeeds'),
        'createdAt': data.get('createdAt') or datetime.utcnow().isoformat(),
        'avatar': (data.get('avatar') or name[0].upper()).strip()[:2],
        'points': int(data.get('points') or 0),
        'lessonsCompleted': int(data.get('lessonsCompleted') or 0),
        'currentStreak': int(data.get('currentStreak') or 0),
        'averageScore': float(data.get('averageScore') or 0),
        'totalTime': int(data.get('totalTime') or 0),
    }

    return child_payload


def _normalise_progress_summary(data: Optional[Dict[str, Any]]) -> Dict[str, Any]:
    if not isinstance(data, dict):
        return {}

    def _to_int(value: Any) -> Optional[int]:
        if value in (None, ''):
            return None
        try:
            return int(value)
        except (TypeError, ValueError):
            return None

    def _to_float(value: Any) -> Optional[float]:
        if value in (None, ''):
            return None
        try:
            return float(value)
        except (TypeError, ValueError):
            return None

    summary: Dict[str, Any] = {}

    completed = _to_int(data.get('lessonsCompleted', data.get('completedLessons')))
    if completed is not None:
        summary['lessonsCompleted'] = completed
        summary['completedLessons'] = completed

    in_progress = _to_int(data.get('inProgressLessons'))
    if in_progress is not None:
        summary['inProgressLessons'] = in_progress

    not_started = _to_int(data.get('notStartedLessons'))
    if not_started is not None:
        summary['notStartedLessons'] = not_started

    total_lessons = _to_int(data.get('totalLessons'))
    if total_lessons is not None:
        summary['totalLessons'] = total_lessons

    total_time = _to_int(data.get('totalTime', data.get('totalMinutes')))
    if total_time is not None:
        summary['totalTime'] = total_time

    streak = _to_int(data.get('currentStreak'))
    if streak is not None:
        summary['currentStreak'] = streak

    perfect_scores = _to_int(data.get('perfectScores'))
    if perfect_scores is not None:
        summary['perfectScores'] = perfect_scores

    avg_score = _to_float(data.get('averageScore'))
    if avg_score is not None:
        summary['averageScore'] = avg_score

    category_progress = data.get('categoryProgress')
    if isinstance(category_progress, dict):
        summary['categoryProgress'] = category_progress

    latest_lessons = data.get('latestLessons')
    if isinstance(latest_lessons, list):
        summary['latestLessons'] = latest_lessons

    last_completed = data.get('lastCompletedLesson')
    if last_completed:
        summary['lastCompletedLesson'] = last_completed

    return summary


@auth_bp.route('/settings/children', methods=['GET', 'POST', 'OPTIONS'])
@jwt_required()
def settings_children():
    """List or create children for the authenticated parent."""
    if request.method == 'OPTIONS':
        return '', 200

    current_user_id = get_jwt_identity()
    repo = get_firestore_repo()
    user = fetch_user_by_id(current_user_id, repo)

    if not user:
        return jsonify({
            'success': False,
            'message': 'User not found'
        }), 404

    if request.method == 'GET':
        return jsonify({'success': True, 'data': user.get('children', [])}), 200

    data = request.get_json() or {}

    had_children = bool(user.get('children'))
    had_active_child = bool(user.get('activeChildId'))

    try:
        child_payload = _build_child_payload(data)
    except (ValueError, TypeError) as exc:
        return jsonify({'success': False, 'message': str(exc)}), 400

    if repo:
        saved_child = repo.create_child(current_user_id, child_payload, initialise_progress=True)
        if not had_children or not had_active_child:
            try:
                repo.set_active_child(current_user_id, saved_child.get('id'))
            except Exception as exc:  # pragma: no cover - safeguard
                logger.warning("Failed to set active child for %s: %s", current_user_id, exc)
    else:
        email_key, local_user = get_local_user_entry_by_id(current_user_id)
        if not local_user:
            return jsonify({'success': False, 'message': 'User not found'}), 404
        local_children = local_user.setdefault('children', [])
        local_children.append(child_payload)
        if not local_user.get('activeChildId'):
            local_user['activeChildId'] = child_payload.get('id')
        users_db[email_key] = local_user
        saved_child = child_payload

    # Refresh parent information to include latest children
    refreshed_user = fetch_user_by_id(current_user_id, repo)

    return jsonify({
        'success': True,
        'message': 'Child profile created successfully',
        'data': {
            'child': saved_child,
            'profile': prepare_user_response(refreshed_user)
        }
    }), 201


@auth_bp.route('/settings/children/<child_id>', methods=['PUT', 'DELETE', 'OPTIONS'])
@jwt_required()
def settings_child_detail(child_id):
    """Update or delete a specific child profile."""
    if request.method == 'OPTIONS':
        return '', 200

    current_user_id = get_jwt_identity()
    repo = get_firestore_repo()
    user = fetch_user_by_id(current_user_id, repo)

    if not user:
        return jsonify({'success': False, 'message': 'User not found'}), 404

    if request.method == 'DELETE':
        if repo:
            repo.delete_child(current_user_id, child_id)
        else:
            email_key, local_user = get_local_user_entry_by_id(current_user_id)
            if not local_user:
                return jsonify({'success': False, 'message': 'User not found'}), 404
            local_user['children'] = [c for c in local_user.get('children', []) if c.get('id') != child_id]
            if local_user.get('activeChildId') == child_id:
                local_user['activeChildId'] = local_user['children'][0]['id'] if local_user.get('children') else None
            if email_key:
                users_db[email_key] = local_user

        refreshed_user = fetch_user_by_id(current_user_id, repo)
        return jsonify({
            'success': True,
            'message': 'Child removed successfully',
            'data': prepare_user_response(refreshed_user)
        }), 200

    # Handle updates
    data = request.get_json() or {}
    child_updates: Dict[str, Any] = {}
    for field in ['name', 'age', 'gradeLevel', 'favoriteColor', 'interests', 'learningNeeds', 'dateOfBirth']:
        if field in data:
            child_updates[field] = data[field]

    if not child_updates:
        return jsonify({'success': False, 'message': 'No updates provided'}), 400

    if repo:
        repo.update_child(current_user_id, child_id, child_updates)
    else:
        email_key, local_user = get_local_user_entry_by_id(current_user_id)
        if not local_user:
            return jsonify({'success': False, 'message': 'User not found'}), 404
        for child in local_user.get('children', []):
            if child.get('id') == child_id:
                child.update(child_updates)
                break
        if email_key:
            users_db[email_key] = local_user

    refreshed_user = fetch_user_by_id(current_user_id, repo)

    return jsonify({
        'success': True,
        'message': 'Child updated successfully',
        'data': prepare_user_response(refreshed_user)
    }), 200


@auth_bp.route('/settings/children/<child_id>/activate', methods=['POST', 'OPTIONS'])
@jwt_required()
def settings_activate_child(child_id):
    """Set the active child for the authenticated parent."""
    if request.method == 'OPTIONS':
        return '', 200

    current_user_id = get_jwt_identity()
    repo = get_firestore_repo()
    user = fetch_user_by_id(current_user_id, repo)

    if not user:
        return jsonify({'success': False, 'message': 'User not found'}), 404

    child_ids = {child.get('id') for child in user.get('children', [])}
    if child_id not in child_ids:
        return jsonify({'success': False, 'message': 'Child not found'}), 404

    if repo:
        repo.set_active_child(current_user_id, child_id)
    else:
        email_key, local_user = get_local_user_entry_by_id(current_user_id)
        if local_user and email_key:
            local_user['activeChildId'] = child_id
            users_db[email_key] = local_user

    refreshed_user = fetch_user_by_id(current_user_id, repo)

    return jsonify({
        'success': True,
        'message': 'Active child updated',
        'data': prepare_user_response(refreshed_user)
    }), 200


@auth_bp.route('/settings/children/<child_id>/progress', methods=['PUT', 'OPTIONS'])
@jwt_required()
def update_child_progress(child_id):
    """Update points and progress summary for a child profile."""
    if request.method == 'OPTIONS':
        return '', 200

    current_user_id = get_jwt_identity()
    repo = get_firestore_repo()
    user = fetch_user_by_id(current_user_id, repo)

    if not user:
        return jsonify({'success': False, 'message': 'User not found'}), 404

    children = user.get('children', []) or []
    target_child_ids = {child.get('id') for child in children}
    if child_id not in target_child_ids:
        return jsonify({'success': False, 'message': 'Child not found'}), 404

    payload = request.get_json() or {}
    points = payload.get('points')
    summary_payload = _normalise_progress_summary(payload.get('summary') or payload)

    updated_child = None

    if repo:
        try:
            updated_child = repo.update_child_progress_summary(
                current_user_id,
                child_id,
                points=points,
                summary=summary_payload or None,
            )
        except Exception as exc:  # pragma: no cover - safeguard around Firestore
            logger.exception("Failed to update progress in Firestore")
            return jsonify({
                'success': False,
                'message': 'Failed to update child progress',
                'error': str(exc)
            }), 500
    else:
        email_key, local_user = get_local_user_entry_by_id(current_user_id)
        if not local_user:
            return jsonify({'success': False, 'message': 'User not found'}), 404

        for child in local_user.get('children', []):
            if child.get('id') == child_id:
                if points is not None:
                    try:
                        child['points'] = max(0, int(points))
                    except (TypeError, ValueError):
                        child['points'] = 0

                if summary_payload:
                    child_progress = child.setdefault('progress', {})
                    child_progress.update(summary_payload)

                    if 'lessonsCompleted' in summary_payload:
                        child['lessonsCompleted'] = summary_payload['lessonsCompleted']
                    if 'currentStreak' in summary_payload:
                        child['currentStreak'] = summary_payload['currentStreak']
                    if 'averageScore' in summary_payload:
                        child['averageScore'] = summary_payload['averageScore']
                    if 'totalTime' in summary_payload:
                        child['totalTime'] = summary_payload['totalTime']

                updated_child = child
                break

        if email_key:
            users_db[email_key] = local_user

    refreshed_user = fetch_user_by_id(current_user_id, repo)
    response_payload = {
        'child': updated_child,
        'summary': summary_payload,
        'profile': prepare_user_response(refreshed_user) if refreshed_user else None,
    }

    return jsonify({
        'success': True,
        'message': 'Child progress updated successfully',
        'data': response_payload
    }), 200

@auth_bp.route('/logout', methods=['POST', 'OPTIONS'])
@jwt_required()
def logout():
    """Logout user by blacklisting token"""
    if request.method == 'OPTIONS':
        return '', 200
    
    try:
        jti = get_jwt()['jti']
        token_blacklist.add(jti)

        response = jsonify({
            'success': True,
            'message': 'Successfully logged out'
        })
        unset_jwt_cookies(response)
        return response, 200
        
    except Exception as e:
        return jsonify({
            'success': False,
            'message': 'Logout failed',
            'error': str(e)
        }), 500

@auth_bp.route('/user', methods=['GET', 'OPTIONS'])
@jwt_required()
def get_current_user():
    """Get current authenticated user's information"""
    if request.method == 'OPTIONS':
        return '', 200
    
    try:
        current_user_id = get_jwt_identity()
        repo = get_firestore_repo()
        user = fetch_user_by_id(current_user_id, repo)
        
        if not user:
            return jsonify({
                'success': False,
                'message': 'User not found'
            }), 404
        
        # Prepare user data
        user_data = prepare_user_response(user)
        user_data['created_at'] = user.get('created_at')
        
        return jsonify({
            'success': True,
            'data': user_data
        }), 200
        
    except Exception as e:
        return jsonify({
            'success': False,
            'message': 'Failed to fetch user data',
            'error': str(e)
        }), 500