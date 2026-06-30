"""
POST /api/v1/auth/login — Authenticate and return JWT
POST /api/v1/auth/register — Register new user
GET  /api/v1/auth/me — Get current user info
"""
from fastapi import APIRouter, HTTPException, Depends, status
from pydantic import BaseModel, Field
from auth.models import user_store
from auth.jwt import create_token
from auth.dependencies import get_current_user, require_admin

router = APIRouter(prefix="/api/v1/auth", tags=["auth"])


# ── Request Schemas ──

class LoginRequest(BaseModel):
    username: str = Field(..., min_length=1, max_length=64)
    password: str = Field(..., min_length=1, max_length=128)


class RegisterRequest(BaseModel):
    username: str = Field(..., min_length=3, max_length=64)
    password: str = Field(..., min_length=6, max_length=128)
    email: str = Field(default="")


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user_id: str
    username: str
    role: str
    expires_in: int  # seconds


class UserInfoResponse(BaseModel):
    user_id: str
    username: str
    role: str
    email: str


# ── Endpoints ──

@router.post("/login", response_model=TokenResponse)
async def login(req: LoginRequest):
    """
    Authenticate user and return JWT token.

    Token contains: user_id, role, exp
    Frontend stores token in localStorage/memory and sends as Bearer header.
    """
    user = user_store.authenticate(req.username, req.password)
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail={
                "error": "ACCESS_DENIED",
                "reason": "Invalid username or password",
                "required_role": "user",
                "current_role": "anonymous",
            },
        )

    token = create_token(user.user_id, user.role)

    return TokenResponse(
        access_token=token,
        user_id=user.user_id,
        username=user.username,
        role=user.role,
        expires_in=1440 * 60,  # 24h in seconds
    )


@router.post("/register", response_model=TokenResponse)
async def register(req: RegisterRequest):
    """
    Register a new user (default role: user).
    Admin-only user creation goes through /api/v1/admin/users.
    """
    # Enforce: self-registration always creates 'user' role (never 'admin')
    try:
        user = user_store.create_user(
            username=req.username,
            password=req.password,
            role="user",
            email=req.email,
        )
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=str(e))

    token = create_token(user.user_id, user.role)

    return TokenResponse(
        access_token=token,
        user_id=user.user_id,
        username=user.username,
        role=user.role,
        expires_in=1440 * 60,
    )


@router.get("/me", response_model=UserInfoResponse)
async def get_me(current_user: dict = Depends(get_current_user)):
    """
    Get current authenticated user info.
    Required: valid JWT token.
    """
    username = current_user.get("user_id", "")
    # Resolve user_id back to username (in dev store, user_id contains info)
    user = None
    for u in user_store._users.values():
        if u.user_id == current_user.get("user_id"):
            user = u
            break

    if user is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    return UserInfoResponse(
        user_id=user.user_id,
        username=user.username,
        role=user.role,
        email=user.email,
    )
