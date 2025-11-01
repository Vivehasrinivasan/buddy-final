#!/usr/bin/env python3
"""
Quick test script to verify Firebase integration and settings endpoints
"""
import requests
import json

BASE_URL = "http://localhost:5000/api"

def test_signup():
    """Test signup with new Firebase schema"""
    print("🧪 Testing signup...")
    
    data = {
        "email": "testparent@example.com",
        "password": "testpass123",
        "firstName": "Test",
        "lastName": "Parent"
    }
    
    response = requests.post(f"{BASE_URL}/auth/signup", json=data)
    print(f"Status: {response.status_code}")
    
    if response.status_code == 201:
        result = response.json()
        print("✅ Signup successful!")
        print(f"User ID: {result.get('user', {}).get('uid')}")
        return result.get('access_token')
    else:
        print(f"❌ Signup failed: {response.text}")
        return None

def test_login():
    """Test login"""
    print("\n🧪 Testing login...")
    
    data = {
        "email": "testparent@example.com",
        "password": "testpass123"
    }
    
    response = requests.post(f"{BASE_URL}/auth/login", json=data)
    print(f"Status: {response.status_code}")
    
    if response.status_code == 200:
        result = response.json()
        print("✅ Login successful!")
        return result.get('access_token')
    else:
        print(f"❌ Login failed: {response.text}")
        return None

def test_settings_endpoints(token):
    """Test settings endpoints"""
    if not token:
        print("❌ No token available for settings tests")
        return
    
    headers = {"Authorization": f"Bearer {token}"}
    
    # Test password verification
    print("\n🧪 Testing password verification...")
    response = requests.post(f"{BASE_URL}/auth/settings/verify-password", 
                           json={"password": "testpass123"}, 
                           headers=headers)
    print(f"Status: {response.status_code}")
    if response.status_code == 200:
        print("✅ Password verification successful!")
    else:
        print(f"❌ Password verification failed: {response.text}")
    
    # Test profile endpoint
    print("\n🧪 Testing profile endpoint...")
    response = requests.get(f"{BASE_URL}/auth/settings/profile", headers=headers)
    print(f"Status: {response.status_code}")
    if response.status_code == 200:
        profile = response.json()
        print("✅ Profile retrieved successfully!")
        print(f"Name: {profile.get('data', {}).get('firstName')} {profile.get('data', {}).get('lastName')}")
    else:
        print(f"❌ Profile retrieval failed: {response.text}")
    
    # Test children endpoint
    print("\n🧪 Testing children list...")
    response = requests.get(f"{BASE_URL}/auth/settings/children", headers=headers)
    print(f"Status: {response.status_code}")
    if response.status_code == 200:
        children = response.json()
        print(f"✅ Children list retrieved! Count: {len(children.get('data', []))}")
    else:
        print(f"❌ Children list failed: {response.text}")
    
    # Test add child
    print("\n🧪 Testing add child...")
    child_data = {
        "name": "Test Child",
        "age": 7,
        "dateOfBirth": "2017-05-15",
        "gradeLevel": "Grade 2"
    }
    response = requests.post(f"{BASE_URL}/auth/settings/children", 
                           json=child_data, 
                           headers=headers)
    print(f"Status: {response.status_code}")
    if response.status_code == 201:
        result = response.json()
        print("✅ Child added successfully!")
        child_id = result.get('data', {}).get('id')
        print(f"Child ID: {child_id}")
        return child_id
    else:
        print(f"❌ Add child failed: {response.text}")
    
    return None

def main():
    print("🚀 Testing BuddySign Firebase Integration")
    print("=" * 50)
    
    # Try login first (in case account exists)
    token = test_login()
    
    # If login fails, try signup
    if not token:
        token = test_signup()
    
    # Test settings endpoints
    test_settings_endpoints(token)
    
    print("\n" + "=" * 50)
    print("🎉 Integration test completed!")

if __name__ == "__main__":
    main()