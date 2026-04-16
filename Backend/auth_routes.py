from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import OAuth2PasswordRequestForm
from pydantic import BaseModel
from sqlalchemy.orm import Session
from sqlalchemy import text

from auth import create_access_token, verify_password, hash_password
from database import get_db

router = APIRouter()

class RegisterRequest(BaseModel):
    username: str
    password: str

@router.post("/register")
def register_user(req: RegisterRequest, db: Session = Depends(get_db)):
    # Check if 'user' role exists
    role_id_query = text("SELECT id FROM roles WHERE role_name = 'user'")
    role_id = db.execute(role_id_query).scalar()
    if not role_id:
        raise HTTPException(status_code=400, detail="User role not found")
    # Check if username exists
    user_exists_query = text("SELECT 1 FROM users WHERE username = :username")
    if db.execute(user_exists_query, {"username": req.username}).first():
        raise HTTPException(status_code=400, detail="Username already taken")

    # Register user
    hashed_password = hash_password(req.password)
    insert_user_query = text("""
        INSERT INTO users (username, password, role_id)
        VALUES (:username, :password, :role_id)
        RETURNING id
    """)
    result = db.execute(insert_user_query, {
        "username": req.username,
        "password": hashed_password,
        "role_id": role_id
    })
    db.commit()

    return {"message": "User registered successfully", "user_id": result.scalar()}

class LoginRequest(BaseModel):
    username: str
    password: str

# class TokenResponse(BaseModel):
#     access_token: str
#     token_type: str
#     user_id: int

@router.post("/login")
def login(request: LoginRequest, db: Session = Depends(get_db)):
    # Query user from database
    user_query = text("SELECT id, username, password, role_id FROM users WHERE username = :username")
    user = db.execute(user_query, {"username": request.username}).mappings().first()
    
    # Check if user exists and password is correct
    if not user or not verify_password(request.password, user["password"]):
        raise HTTPException(
            status_code=401, 
            detail="Invalid username or password"
        )
    
    # Create access token
    token = create_access_token({
        "sub": str(user["id"]),
        "role": str(user["role_id"])
    })
    
    return {
        "access_token": token,
        "token_type": "bearer",
        "user_id": user["id"]
    }

@router.post("/logout")
def logout():
    return {"message": "Logout successful. Discard token on client side."}
