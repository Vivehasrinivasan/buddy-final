"""Firebase client utilities for BuddySign backend."""
from __future__ import annotations

import json
import logging
import os
import threading
from typing import Any, Dict, List, Optional

import firebase_admin
from firebase_admin import credentials, firestore
from google.cloud.firestore_v1 import FieldFilter

logger = logging.getLogger(__name__)


class FirebaseNotConfiguredError(RuntimeError):
    """Raised when Firebase credentials are not configured."""


_initialise_lock = threading.Lock()
_firestore_client: Optional[firestore.Client] = None
_user_repository: Optional["FirestoreUserRepository"] = None


def _build_service_account_dict() -> Optional[Dict[str, Any]]:
    """Create a service account dictionary from environment variables."""

    service_account_path = os.getenv("FIREBASE_SERVICE_ACCOUNT_PATH")
    if service_account_path:
        service_account_path = service_account_path.strip()
        if service_account_path:
            if not os.path.isfile(service_account_path):
                raise FirebaseNotConfiguredError(
                    "FIREBASE_SERVICE_ACCOUNT_PATH does not point to a valid file"
                )
            with open(service_account_path, "r", encoding="utf-8") as file:
                return json.load(file)

    service_account_json = os.getenv("FIREBASE_SERVICE_ACCOUNT_JSON")
    if service_account_json:
        try:
            return json.loads(service_account_json)
        except json.JSONDecodeError as exc:
            raise FirebaseNotConfiguredError(
                "FIREBASE_SERVICE_ACCOUNT_JSON is not valid JSON"
            ) from exc

    required_fields = (
        "FIREBASE_PROJECT_ID",
        "FIREBASE_PRIVATE_KEY_ID",
        "FIREBASE_PRIVATE_KEY",
        "FIREBASE_CLIENT_EMAIL",
        "FIREBASE_CLIENT_ID",
    )

    if all(os.getenv(field) for field in required_fields):
        private_key = os.getenv("FIREBASE_PRIVATE_KEY", "").replace("\\n", "\n")
        return {
            "type": "service_account",
            "project_id": os.getenv("FIREBASE_PROJECT_ID"),
            "private_key_id": os.getenv("FIREBASE_PRIVATE_KEY_ID"),
            "private_key": private_key,
            "client_email": os.getenv("FIREBASE_CLIENT_EMAIL"),
            "client_id": os.getenv("FIREBASE_CLIENT_ID"),
            "auth_uri": os.getenv(
                "FIREBASE_AUTH_URI", "https://accounts.google.com/o/oauth2/auth"
            ),
            "token_uri": os.getenv(
                "FIREBASE_TOKEN_URI", "https://oauth2.googleapis.com/token"
            ),
            "auth_provider_x509_cert_url": os.getenv(
                "FIREBASE_AUTH_PROVIDER_X509_CERT_URL",
                "https://www.googleapis.com/oauth2/v1/certs",
            ),
            "client_x509_cert_url": os.getenv("FIREBASE_CLIENT_X509_CERT_URL"),
        }

    return None


def _initialise_app() -> firebase_admin.App:
    """Initialise the firebase_admin application if needed."""
    with _initialise_lock:
        if firebase_admin._apps:
            return firebase_admin.get_app()

        service_account = _build_service_account_dict()
        if not service_account:
            raise FirebaseNotConfiguredError(
                "Firebase credentials are not configured. Provide either a service "
                "account file path, JSON string, or individual credential fields in the environment."
            )

        cred = credentials.Certificate(service_account)
        options: Dict[str, Any] = {}

        project_id = os.getenv("FIREBASE_PROJECT_ID")
        if project_id:
            options["projectId"] = project_id

        storage_bucket = os.getenv("FIREBASE_STORAGE_BUCKET")
        if storage_bucket:
            options["storageBucket"] = storage_bucket

        logger.info("Initialising Firebase app for project %s", project_id)
        return firebase_admin.initialize_app(cred, options or None)


def get_firestore_client() -> firestore.Client:
    """Return a singleton Firestore client instance."""
    global _firestore_client

    if _firestore_client is not None:
        return _firestore_client

    app = _initialise_app()
    database_id = os.getenv("FIRESTORE_DATABASE_ID", "(default)") or "(default)"

    if database_id != "(default)":
        logger.info("Requested Firestore database '%s'", database_id)

    try:
        if database_id != "(default)":
            _firestore_client = firestore.client(app=app, database=database_id)
        else:
            _firestore_client = firestore.client(app=app)
    except TypeError:
        if database_id != "(default)":
            logger.warning(
                "Installed firebase_admin version does not support custom Firestore database ids. "
                "Falling back to '(default)'."
            )
        _firestore_client = firestore.client(app=app)
    return _firestore_client


class FirestoreUserRepository:
    """Repository helper for reading/writing user data in Firestore."""

    PARENTS_COLLECTION = "Parents"
    CHILDREN_SUBCOLLECTION = "Children"
    PROGRESS_SUBCOLLECTION = "Progress"
    REWARDS_SUBCOLLECTION = "Rewards"

    def __init__(self, client: firestore.Client):
        self._client = client
        self._collection = client.collection(self.PARENTS_COLLECTION)

    # ------------------------------------------------------------------
    # Internal helpers
    # ------------------------------------------------------------------
    def _init_child_subcollections(self, parent_id: str, child_id: str) -> None:
        """Ensure the standard subcollections exist for a child record."""

        child_ref = (
            self._collection
            .document(parent_id)
            .collection(self.CHILDREN_SUBCOLLECTION)
            .document(child_id)
        )

        # Create placeholder progress summary document if not present
        progress_ref = child_ref.collection(self.PROGRESS_SUBCOLLECTION).document("summary")
        if not progress_ref.get().exists:
            progress_ref.set(
                {
                    "lessonsCompleted": 0,
                    "currentStreak": 0,
                    "averageScore": 0,
                    "totalTime": 0,
                    "updatedAt": firestore.SERVER_TIMESTAMP,
                }
            )

        rewards_ref = child_ref.collection(self.REWARDS_SUBCOLLECTION).document("summary")
        if not rewards_ref.get().exists:
            rewards_ref.set(
                {
                    "totalBadges": 0,
                    "lastClaimed": None,
                    "updatedAt": firestore.SERVER_TIMESTAMP,
                }
            )

    @staticmethod
    def _doc_to_child(doc: firestore.DocumentSnapshot) -> Dict[str, Any]:
        data = doc.to_dict() or {}
        data.setdefault("id", doc.id)
        return data

    def _get_child_progress_summary(self, parent_id: str, child_id: str) -> Dict[str, Any]:
        child_ref = (
            self._collection
            .document(parent_id)
            .collection(self.CHILDREN_SUBCOLLECTION)
            .document(child_id)
        )
        progress_doc = child_ref.collection(self.PROGRESS_SUBCOLLECTION).document("summary").get()
        return progress_doc.to_dict() or {}

    def _get_children_for_parent(self, parent_id: str) -> List[Dict[str, Any]]:
        children_ref = (
            self._collection
            .document(parent_id)
            .collection(self.CHILDREN_SUBCOLLECTION)
        )

        children: List[Dict[str, Any]] = []
        for child_doc in children_ref.stream():
            child = self._doc_to_child(child_doc)
            child.setdefault("createdAt", child_doc.create_time.isoformat() if child_doc.create_time else None)
            progress = self._get_child_progress_summary(parent_id, child["id"])
            if progress:
                child["progress"] = progress
            children.append(child)
        return children

    def _get_child_document(self, parent_id: str, child_id: str) -> firestore.DocumentReference:
        return (
            self._collection
            .document(parent_id)
            .collection(self.CHILDREN_SUBCOLLECTION)
            .document(child_id)
        )

    def get_child(self, parent_id: str, child_id: str) -> Optional[Dict[str, Any]]:
        child_ref = self._get_child_document(parent_id, child_id)
        snapshot = child_ref.get()
        if not snapshot.exists:
            return None
        child = self._doc_to_child(snapshot)
        progress = self._get_child_progress_summary(parent_id, child_id)
        if progress:
            child["progress"] = progress
        return child

    def _doc_to_user(self, doc: firestore.DocumentSnapshot) -> Dict[str, Any]:
        data = doc.to_dict() or {}
        parent_id = doc.id
        data.setdefault("id", parent_id)
        # Ensure email field is preserved
        if "email" not in data:
            data["email"] = doc.get("email") or doc.id
        data["children"] = self._get_children_for_parent(parent_id)
        return data

    # ------------------------------------------------------------------
    # Parent helpers
    # ------------------------------------------------------------------
    def get_user_by_email(self, email: str) -> Optional[Dict[str, Any]]:
        query = (
            self._collection
            .where(filter=FieldFilter("email", "==", email))
            .limit(1)
        )
        docs = list(query.stream())
        if docs:
            return self._doc_to_user(docs[0])
        return None

    def get_user_by_id(self, user_id: str) -> Optional[Dict[str, Any]]:
        doc = self._collection.document(user_id).get()
        if doc.exists:
            return self._doc_to_user(doc)
        return None

    def create_user(self, data: Dict[str, Any]) -> Dict[str, Any]:
        parent_id = data.get("id")
        if not parent_id:
            raise ValueError("Parent data must include an 'id' field")

        parent_data = {k: v for k, v in data.items() if k not in {"children"}}
        children = data.get("children", [])

        doc_ref = self._collection.document(parent_id)
        doc_ref.set(parent_data)

        for child in children:
            self.create_child(parent_id, child, initialise_progress=True)

        return self.get_user_by_id(parent_id)

    def update_user(self, parent_id: str, updates: Dict[str, Any]) -> None:
        if not parent_id:
            raise ValueError("Parent id is required for update")
        if not updates:
            return
        self._collection.document(parent_id).update(updates)

    # ------------------------------------------------------------------
    # Children helpers
    # ------------------------------------------------------------------
    def create_child(
        self,
        parent_id: str,
        child_data: Dict[str, Any],
        *,
        initialise_progress: bool = False,
    ) -> Dict[str, Any]:
        if not parent_id:
            raise ValueError("Parent id is required to create child")

        child_id = child_data.get("id")
        if not child_id:
            raise ValueError("Child data must include an 'id' field")

        child_ref = (
            self._collection
            .document(parent_id)
            .collection(self.CHILDREN_SUBCOLLECTION)
            .document(child_id)
        )

        child_payload = {k: v for k, v in child_data.items() if k != "id"}
        child_ref.set(child_payload)

        if initialise_progress:
            self._init_child_subcollections(parent_id, child_id)

        child_snapshot = child_ref.get()
        child = self._doc_to_child(child_snapshot)
        child["progress"] = self._get_child_progress_summary(parent_id, child_id)
        return child

    def update_child(self, parent_id: str, child_id: str, updates: Dict[str, Any]) -> None:
        if not updates:
            return
        self._collection.document(parent_id) \
            .collection(self.CHILDREN_SUBCOLLECTION) \
            .document(child_id) \
            .update(updates)

    def delete_child(self, parent_id: str, child_id: str) -> None:
        self._collection.document(parent_id) \
            .collection(self.CHILDREN_SUBCOLLECTION) \
            .document(child_id) \
            .delete()

    def set_active_child(self, parent_id: str, child_id: Optional[str]) -> None:
        self.update_user(parent_id, {"activeChildId": child_id})

    def get_children(self, parent_id: str) -> List[Dict[str, Any]]:
        return self._get_children_for_parent(parent_id)

    def update_child_progress_summary(
        self,
        parent_id: str,
        child_id: str,
        *,
        points: Optional[float] = None,
        summary: Optional[Dict[str, Any]] = None,
    ) -> Optional[Dict[str, Any]]:
        if not parent_id:
            raise ValueError("Parent id is required")
        if not child_id:
            raise ValueError("Child id is required")

        self._init_child_subcollections(parent_id, child_id)
        child_ref = self._get_child_document(parent_id, child_id)
        progress_ref = child_ref.collection(self.PROGRESS_SUBCOLLECTION).document("summary")

        updates: Dict[str, Any] = {}

        if points is not None:
            try:
                updates["points"] = max(0, float(points))
            except (TypeError, ValueError):
                updates["points"] = 0

        sanitized_summary: Dict[str, Any] = {}
        if summary:
            for key, value in summary.items():
                if value is None:
                    continue
                sanitized_summary[key] = value

        if sanitized_summary:
            sanitized_summary["updatedAt"] = firestore.SERVER_TIMESTAMP
            progress_ref.set(sanitized_summary, merge=True)

            # Mirror headline stats on child document for quick access
            headline_fields = {
                "lessonsCompleted",
                "currentStreak",
                "averageScore",
                "totalTime",
                "perfectScores",
                "totalLessons",
                "inProgressLessons",
                "notStartedLessons",
            }
            for field in headline_fields:
                if field in sanitized_summary:
                    updates[field] = sanitized_summary[field]

            if "categoryProgress" in sanitized_summary:
                updates["categoryProgress"] = sanitized_summary["categoryProgress"]

        if updates:
            updates["progressUpdatedAt"] = firestore.SERVER_TIMESTAMP
            child_ref.update(updates)

        return self.get_child(parent_id, child_id)


def get_user_repository() -> FirestoreUserRepository:
    """Return a singleton user repository."""
    global _user_repository

    if _user_repository is None:
        client = get_firestore_client()
        _user_repository = FirestoreUserRepository(client)

    return _user_repository