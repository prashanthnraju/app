"""
Test script to verify API endpoints
"""
import requests
import json

BASE_URL = "http://localhost:8001/api"

def test_register():
    """Test user registration"""
    print("Testing user registration...")
    data = {
        "email": "test@kpcl.com",
        "name": "Test Engineer",
        "password": "password123",
        "assigned_power_stations": ["rtps", "ytps"]
    }
    
    response = requests.post(f"{BASE_URL}/auth/register", json=data)
    print(f"Status: {response.status_code}")
    if response.status_code == 200:
        result = response.json()
        print(f"✓ User registered: {result['user']['name']}")
        print(f"✓ Token: {result['access_token'][:50]}...")
        return result['access_token']
    else:
        print(f"✗ Registration failed: {response.text}")
        return None

def test_login():
    """Test user login"""
    print("\nTesting user login...")
    data = {
        "email": "test@kpcl.com",
        "password": "password123"
    }
    
    response = requests.post(f"{BASE_URL}/auth/login", json=data)
    print(f"Status: {response.status_code}")
    if response.status_code == 200:
        result = response.json()
        print(f"✓ Login successful: {result['user']['name']}")
        print(f"✓ Assigned stations: {result['user']['assigned_power_stations']}")
        return result['access_token']
    else:
        print(f"✗ Login failed: {response.text}")
        return None

def test_get_power_stations(token):
    """Test getting power stations"""
    print("\nTesting get power stations...")
    headers = {"Authorization": f"Bearer {token}"}
    
    response = requests.get(f"{BASE_URL}/power-stations", headers=headers)
    print(f"Status: {response.status_code}")
    if response.status_code == 200:
        stations = response.json()
        print(f"✓ Retrieved {len(stations)} power stations:")
        for station in stations:
            print(f"  - {station['name']} ({station['abbreviation']})")
        return stations
    else:
        print(f"✗ Failed to get power stations: {response.text}")
        return []

def test_get_filesystem(token, power_station_id):
    """Test getting filesystem items"""
    print(f"\nTesting get filesystem for {power_station_id}...")
    headers = {"Authorization": f"Bearer {token}"}
    params = {"power_station_id": power_station_id, "parent_id": None}
    
    response = requests.get(f"{BASE_URL}/filesystem", headers=headers, params=params)
    print(f"Status: {response.status_code}")
    if response.status_code == 200:
        items = response.json()
        print(f"✓ Retrieved {len(items)} items:")
        for item in items[:5]:  # Show first 5
            print(f"  - [{item['type']}] {item['name']}")
        return items
    else:
        print(f"✗ Failed to get filesystem: {response.text}")
        return []

if __name__ == "__main__":
    print("=" * 60)
    print("KPCL Document Management API Test")
    print("=" * 60)
    
    # Test registration (will fail if user exists)
    token = test_register()
    
    # If registration failed, try login
    if not token:
        token = test_login()
    
    if token:
        # Test getting power stations
        stations = test_get_power_stations(token)
        
        # Test filesystem
        if stations:
            test_get_filesystem(token, stations[0]['id'])
    
    print("\n" + "=" * 60)
    print("Test completed!")
    print("=" * 60)
