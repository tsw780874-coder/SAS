"""
FastAPI RBAC Dependencies — inject role checks into route handlers.

Usage:
  @router.get("/admin/users")
  async def admin_users(current_user = Depends(require_admin)):
      ...
"""
from typing import Optional
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from auth.jwt import decode_token

security = HTTPBearer(auto_error=False)


def get_current_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(security),
) -> dict:
    """
    Validate JWT and return payload.
    Returns 401 if missing/invalid/expired token.
    """
    if credentials is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail={
                "error": "ACCESS_DENIED",
                "reason": "Missing authentication token",
                "required_role": "user",
                "current_role": "anonymous",
            },
        )

    payload = decode_token(credentials.credentials)
    if payload is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail={
                "error": "ACCESS_DENIED",
                "reason": "Invalid or expired token",
                "required_role": "user",
                "current_role": "anonymous",
            },
        )
    return payload


def require_admin(
    current_user: dict = Depends(get_current_user),
) -> dict:
    """
    Require admin role. Returns 403 if user is not admin.
    """
    role = current_user.get("role", "")
    if role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail={
                "error": "ACCESS_DENIED",
                "reason": "Insufficient permissions",
                "required_role": "admin",
                "current_role": role,
            },
        )
    return current_user


def require_user(
    current_user: dict = Depends(get_current_user),
) -> dict:
    """
    Require at least 'user' role (user OR admin).
    """
    role = current_user.get("role", "")
    if role not in ("user", "admin"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail={
                "error": "ACCESS_DENIED",
                "reason": "Insufficient permissions",
                "required_role": "user",
                "current_role": role,
            },
        )
    return current_user


def get_optional_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(security),
) -> Optional[dict]:
    """
    Optional auth — returns payload or None without error.
    For routes that work both authenticated and anonymous.
    """
    if credentials is None:
        return None
    return decode_token(credentials.credentials)
