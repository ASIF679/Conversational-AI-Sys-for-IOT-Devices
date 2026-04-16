from fastapi import FastAPI, Depends, HTTPException
from sqlalchemy.orm import Session
import uuid
import random
from datetime import date, datetime, timedelta
from uuid import UUID
from fastapi.middleware.cors import CORSMiddleware
from datetime import datetime, timedelta
from chat import DB_CONFIG
import psycopg2
from psycopg2.extras import RealDictCursor
from psycopg2 import sql
from datetime import datetime
from database import SessionLocal
from models import Base, User, Device, IoTData
from sqlalchemy import text
from pydantic import BaseModel
from typing import List
from fastapi import FastAPI
from pydantic import BaseModel
import config
from chat import process_smart_home_query
from auth_routes import router as auth_router
from auth_routes import router as auth_router

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # or ["http://localhost:3000"]
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(auth_router, prefix="/auth", tags=["Auth"])
# Pydantic model for the telemetry data
class TelemetryData(BaseModel):
    deviceId: str
    timestamp: str
    energyWatts: float

class BulkTelemetryData(BaseModel):
    data: List[TelemetryData]

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
@app.get("/")
def read_root():
    return {"message": "Hello, FastAPI!"}

@app.get("/health")
def health_check(db: Session = Depends(get_db)):
    try:
        db.execute(text("SELECT 1")) 
        return {"message": "Database is connected"}
    except Exception as e:
        return {"message": "Database connection failed", "error": str(e)}

@app.post("/api/telemetry")
async def create_telemetry_data(telemetry_data: TelemetryData, db: Session = Depends(get_db)):
    try:
        device_id = uuid.UUID(telemetry_data.deviceId)
        timestamp = datetime.fromisoformat(telemetry_data.timestamp.replace("Z", ""))
        energy = telemetry_data.energyWatts
        iot_entry = IoTData(
            device_id=device_id,
            timestamp=timestamp,
            energy_consumed=energy
        )
        db.add(iot_entry)
        db.commit()

        return {"message": "Telemetry data created successfully", "device_id": str(device_id)}
    except ValueError as e:
        raise HTTPException(status_code=400, detail=f"Invalid data format: {str(e)}")
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Error processing request: {str(e)}")

@app.post("/api/telemetry/bulk")
async def create_bulk_telemetry_data(bulk_data: BulkTelemetryData, db: Session = Depends(get_db)):
    inserted_count = 0
    errors = []
    
    # Get or create dummy user
    dummy_user = db.query(User).filter(User.username == "dummy_user").first()
    if not dummy_user:
        dummy_user = User(id=uuid.uuid4(), username="dummy_user", role_id=uuid.uuid4())
        db.add(dummy_user)
        db.commit()
        db.refresh(dummy_user)

    for item in bulk_data.data:
        try:
            device_id = uuid.UUID(item.deviceId)
            timestamp = datetime.fromisoformat(item.timestamp.replace("Z", ""))
            energy = item.energyWatts

            # Check if device exists
            device = db.query(Device).filter(Device.id == device_id).first()
            if not device:
                device = Device(
                    id=device_id,
                    user_id=dummy_user.id,
                    device_name=f"device-{device_id.hex[:6]}"
                )
                db.add(device)
                db.commit()

            # Create IoT data entry
            iot_entry = IoTData(
                device_id=device_id,
                timestamp=timestamp,
                energy_consumed=energy
            )
            db.add(iot_entry)
            inserted_count += 1
        except Exception as e:
            errors.append({"deviceId": item.deviceId, "error": str(e)})
            continue

    db.commit()
    return {
        "message": "Bulk telemetry data processed",
        "inserted_count": inserted_count,
        "error_count": len(errors),
        "errors": errors
    }
class QueryRequest(BaseModel):
    question: str
# chat endpoint:::
@app.post("/query")
async def smart_home_query(request: QueryRequest):
    result = process_smart_home_query(request.question)
    return result

# 🔹Admin Dashboard Endpoint
# @app.get("/admin/dashboard")
# def admin_dashboard(db: Session = Depends(get_db)):
#     try:
#         # 1. Get the 'admin' role ID
#         admin_role_id_query = text("SELECT id FROM roles WHERE role_name = 'admin'")
#         admin_role_id = db.execute(admin_role_id_query).scalar()
#         # 2. Count total users excluding admins
#         total_users_query = text("SELECT COUNT(*) FROM users WHERE role_id != :admin_role_id")
#         total_users = db.execute(total_users_query, {"admin_role_id": admin_role_id}).scalar()
#         # 3. Count total devices owned by non-admins
#         total_devices_query = text("""
#             SELECT COUNT(*) 
#             FROM devices d 
#             JOIN users u ON d.user_id = u.id 
#             WHERE u.role_id != :admin_role_id
#         """)
#         total_devices = db.execute(total_devices_query, {"admin_role_id": admin_role_id}).scalar()

#         # 4. List of users and their devices
#         users_devices_query = text("""
#             SELECT 
#                 u.id AS user_id,
#                 u.username,
#                 d.id AS device_id,
#                 d.device_name
#             FROM users u
#             LEFT JOIN devices d ON u.id = d.user_id
#             WHERE u.role_id != :admin_role_id
#             ORDER BY u.username, d.device_name
#         """)
#         result = db.execute(users_devices_query, {"admin_role_id": admin_role_id}).mappings().all()

#         # Structure the results into users with their devices and device count
#         user_map = {}
#         for row in result:
#             uid = row['user_id']
#             if uid not in user_map:
#                 user_map[uid] = {
#                     "user_id": uid,
#                     "username": row['username'],
#                     "device_count": 0,
#                     "devices": []
#                 }
#             if row['device_id']:
#                 user_map[uid]["device_count"] += 1
#                 user_map[uid]["devices"].append({
#                     "device_id": row['device_id'],
#                     "device_name": row['device_name']
#                 })

#         return {
#             "total_users": total_users,
#             "total_devices": total_devices,
#             "users": list(user_map.values())
#         }
#     except Exception as e:
#         return {"error": str(e)}

# get each Device Data end Point:::

@app.get("/device/{device_id}")
def get_device_data(device_id: str, db: Session = Depends(get_db)):
    try:
        # Step 1: Get device details and total energy consumed
        query = text("""
            SELECT 
                d.id AS device_id,
                d.device_name,
                d.user_id,
                COALESCE(SUM(i.energy_consumed), 0) AS total_energy_consumed
            FROM devices d
            LEFT JOIN iot_data i ON d.id = i.device_id
            WHERE d.id = :device_id
            GROUP BY d.id, d.device_name, d.user_id
        """)
        
        device_result = db.execute(query, {"device_id": device_id}).mappings().first()
        
        # Check if device exists
        if not device_result:
            return {"error": "Device not found"}
        
        # Step 2: Define time window - last 5 full hours
        now = datetime.utcnow().replace(minute=0, second=0, microsecond=0)
        five_hours_ago = now - timedelta(hours=5)
        
        # Step 3: Generate hourly average using LEFT JOIN on series
        stream_query = text("""
            WITH hours AS (
                SELECT generate_series(
                    :from_time,
                    :to_time - interval '1 hour',
                    interval '1 hour'
                ) AS hour
            )
            SELECT 
                h.hour,
                AVG(i.energy_consumed) AS avg_energy_consumed
            FROM hours h
            LEFT JOIN iot_data i ON i.device_id = :device_id 
                AND date_trunc('hour', i.timestamp) = h.hour
            GROUP BY h.hour
            ORDER BY h.hour
        """)
        
        stream_data = db.execute(
            stream_query,
            {
                "device_id": device_id,
                "from_time": five_hours_ago,
                "to_time": now
            }
        ).mappings().all()
        
        # Step 4: Format hourly data
        hourly_data = []
        for row in stream_data:
            hour_start = row["hour"]
            hour_end = hour_start + timedelta(hours=1)
            hourly_data.append({
                "from": hour_start.isoformat() + "Z",
                "to": hour_end.isoformat() + "Z",
                "average": float(row["avg_energy_consumed"]) if row["avg_energy_consumed"] else 0.0
            })
        
        # Step 5: Return device data in same format
        return {
            "device_id": device_result["device_id"],
            "device_name": device_result["device_name"],
            "user_id": device_result["user_id"],
            "total_energy_consumed": float(device_result["total_energy_consumed"]),
            "last_5_hours_data": hourly_data
        }
        
    except Exception as e:
        return {"error": str(e)}
# user dahsboard
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy.sql import text
from datetime import datetime, timedelta

@app.get("/user/{user_id}/devices")
def get_user_devices(user_id: str, db: Session = Depends(get_db)):
    try:
        # Step 1: Get all devices for the user
        query = text("""
            SELECT d.id AS device_id, d.device_name,
                   COALESCE(SUM(i.energy_consumed), 0) AS total_energy_consumed
            FROM devices d
            LEFT JOIN iot_data i ON d.id = i.device_id
            WHERE d.user_id = :user_id
            GROUP BY d.id, d.device_name
            ORDER BY d.device_name
        """)
        devices = db.execute(query, {"user_id": user_id}).mappings().all()

        # Step 2: Define time window - last 5 full hours
        now = datetime.utcnow().replace(minute=0, second=0, microsecond=0)
        five_hours_ago = now - timedelta(hours=5)

        enriched_devices = []
        for device in devices:
            device_id = device["device_id"]

            # Step 3: Generate hourly average using LEFT JOIN on series
            stream_query = text("""
                WITH hours AS (
                    SELECT generate_series(
                        :from_time,
                        :to_time - interval '1 hour',
                        interval '1 hour'
                    ) AS hour
                )
                SELECT 
                    h.hour,
                    AVG(i.energy_consumed) AS avg_energy_consumed
                FROM hours h
                LEFT JOIN iot_data i
                    ON i.device_id = :device_id
                    AND date_trunc('hour', i.timestamp) = h.hour
                GROUP BY h.hour
                ORDER BY h.hour
            """)

            stream_data = db.execute(
                stream_query,
                {
                    "device_id": device_id,
                    "from_time": five_hours_ago,
                    "to_time": now
                }
            ).mappings().all()

            hourly_data = []
            for row in stream_data:
                hour_start = row["hour"]
                hour_end = hour_start + timedelta(hours=1)
                hourly_data.append({
                    "from": hour_start.isoformat() + "Z",
                    "to": hour_end.isoformat() + "Z",
                    "average": float(row["avg_energy_consumed"]) if row["avg_energy_consumed"] else 0.0
                })

            enriched_devices.append({
                "device_id": device_id,
                "device_name": device["device_name"],
                "total_energy_consumed": float(device["total_energy_consumed"]),
                "last_5_hours_data": hourly_data
            })

        return {
            "user_id": user_id,
            "devices": enriched_devices
        }

    except Exception as e:
        return {"error": str(e)}
# === Pydantic Input Schema ===
class DataGenerationRequest(BaseModel):
    user_id: UUID
    date: date

# === Hardcoded Device IDs ===
DEVICES = [
    "4b4d54b4-cfd0-4a18-afa2-8646d5cdba6f",
    "8a2dfe25-e29d-46ad-aeef-2d7026b1a970",
    "ab4f1c2a-4e29-4db7-ac5e-25c19be66b01",
    "ea177002-af05-47c1-9f98-3d754f313624",
    "f966638f-ceff-4f3b-b821-905582104dae"
]

# === Data Generation Logic ===
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import text
from pydantic import BaseModel
from datetime import date, datetime, timedelta
from uuid import UUID
import random
from typing import List

# === Pydantic Schemas ===
class DataGenerationRequest(BaseModel):
    user_id: UUID
    date: date

class DeviceDataPoint(BaseModel):
    device_id: str
    timestamp: datetime
    energy_consumed: float

# === Data Generation Endpoint ===
@app.post("/generate-data")
def generate_user_device_data(request: DataGenerationRequest, db: Session = Depends(get_db)):
    try:
        # Step 1: Get all devices for the user
        device_query = text("""
            SELECT id, device_name
            FROM devices
            WHERE user_id = :user_id
        """)
        devices = db.execute(device_query, {"user_id": str(request.user_id)}).mappings().all()

        if not devices:
            return {"message": "No devices found for this user."}

        # Step 2: Generate and insert 60 * 24 = 1440 entries per device
        target_date = request.date
        base_datetime = datetime.combine(target_date, datetime.min.time())

        # Pre-build insert query
        insert_query = text("""
            INSERT INTO iot_data (device_id, timestamp, energy_consumed)
            VALUES (:device_id, :timestamp, :energy_consumed)
        """)

        total_inserted = 0
        for device in devices:
            device_id = device["id"]
            for minute in range(1440):  # 24 hours × 60 minutes
                timestamp = base_datetime + timedelta(minutes=minute)
                energy_consumed = round(random.uniform(5, 250), 2)
                db.execute(insert_query, {
                    "device_id": device_id,
                    "timestamp": timestamp,
                    "energy_consumed": energy_consumed
                })
                total_inserted += 1

        db.commit()

        return {
            "message": "Data generated successfully",
            "devices": [{"id": d["id"], "name": d["device_name"]} for d in devices],
            "date": str(target_date),
            "rows_inserted": total_inserted
        }

    except Exception as e:
        db.rollback()
        return {"error": str(e)}