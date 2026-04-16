import requests
import random
import time
from datetime import datetime, timedelta
from uuid import UUID

# Constants
BASE_URL = "http://localhost:8000/api/telemetry"
DEVICES = [
    "4b4d54b4-cfd0-4a18-afa2-8646d5cdba6f",
    "8a2dfe25-e29d-46ad-aeef-2d7026b1a970",
    "ab4f1c2a-4e29-4db7-ac5e-25c19be66b01",
    "ea177002-af05-47c1-9f98-3d754f313624",
    "f966638f-ceff-4f3b-b821-905582104dae"
]

def validate_uuid(device_id):
    try:
        UUID(device_id)
        return True
    except ValueError:
        return False

def main():
    # Validate all device UUIDs first
    for device in DEVICES:
        if not validate_uuid(device):
            raise ValueError(f"Invalid device UUID: {device}")

    start_of_today = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
    
    for t in range(0, 24 * 60 * 60, 60):
        ts = (start_of_today + timedelta(seconds=t)).isoformat() + "Z"
        
        for device in DEVICES:
            payload = {
                "deviceId": device,
                "timestamp": ts,
                "energyWatts": random.uniform(5, 250)
            }
            
            try:
                response = requests.post(BASE_URL, json=payload)  # Use json instead of data
                response.raise_for_status()  # Raise exception for bad status codes
                print(f"Successfully posted data for device {device} at {ts}")
            except requests.exceptions.RequestException as e:
                print(f"Error posting data for device {device}: {e}")
        
        time.sleep(0.1)

if __name__ == "__main__":
    main()