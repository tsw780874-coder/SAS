"""
JWT Token utilities — encode, decode, validate.
"""
import time
from typing import Optional
from jose import JWTError, jwt
from config import get_settings

settings = get_settings()


def create_token(user_id: str, role: str, expires_minutes: Optional[int] = None) -> str:
    """
    Create a JWT access token.

    Token payload:
      - user_id: str
      - role: "admin" | "user"
      - exp: expiry timestamp
      - iat: issued at
    """
    expire = int(time.time()) + ((expires_minutes or settings.jwt_expire_minutes) * 60)
    payload = {
        "user_id": user_id,
        "role": role,
        "exp": expire,
        "iat": int(time.time()),
    }
    return jwt.encode(payload, settings.secret_key, algorithm=settings.jwt_algorithm)


def decode_token(token: str) -> Optional[dict]:
    """
    Decode and validate a JWT token.
    Returns payload dict if valid, None if expired/invalid.
    """
    try:
        payload = jwt.decode(token, settings.secret_key, algorithms=[settings.jwt_algorithm])
        return payload
    except JWTError:
        return None


def get_role_from_token(token: str) -> Optional[str]:
    """Extract role from a valid token."""
    payload = decode_token(token)
    if payload is None:
        return None
    return payload.get("role")


def get_user_id_from_token(token: str) -> Optional[str]:
    """Extract user_id from a valid token."""
    payload = decode_token(token)
    if payload is None:
        return None
    return payload.get("user_id")
