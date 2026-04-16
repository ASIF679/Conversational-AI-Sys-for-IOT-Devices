from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt
import config
from pydantic import BaseModel

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/login")  # must match your login route
class TokenData(BaseModel):
    user_id: str
    role: str

def get_current_user(token: str = Depends(oauth2_scheme)) -> TokenData:
    try:
        payload = jwt.decode(token, config.SECRET_KEY, algorithms=[config.ALGORITHM])
        user_id: str = payload.get("sub")
        role: str = payload.get("role")
        if user_id is None or role is None:
            raise HTTPException(status_code=401, detail="Invalid token payload")
        return TokenData(user_id=user_id, role=role)
    except JWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        )

def require_user(current_user: TokenData = Depends(get_current_user)):
    if current_user.role.lower() != "user":
        raise HTTPException(status_code=403, detail="User access only")
    return current_user

def require_admin(current_user: TokenData = Depends(get_current_user)):
    if current_user.role.lower() != "admin":
        raise HTTPException(status_code=403, detail="Admin access only")
    return current_user

