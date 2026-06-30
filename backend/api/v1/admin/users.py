"""
GET /api/v1/admin/users — List all users (admin only)
POST /api/v1/admin/users — Create user with any role (admin only)
DELETE /api/v1/admin/users/{username} — Delete user (admin only)
"""
from fastapi import APIRouter, Depends, HTTPException, status
from auth.dependencies import require_admin
from auth.models import user_store
from pydantic import BaseModel, Field

router = APIRouter(prefix="/api/v1/admin/users", tags=["admin:users"])


class CreateUserRequest(BaseModel):
    username: str = Field(..., min_length=3, max_length=64)
    password: str = Field(..., min_length=6, max_length=128)
    role: str = Field(default="user", pattern="^(admin|user)$")
    email: str = Field(default="")


@router.get("")
async def list_users(admin: dict = Depends(require_admin)):
    """List all registered users. Admin only."""
    users = []
    for u in user_store._users.values():
        users.append({
            "user_id": u.user_id,
            "username": u.username,
            "role": u.role,
            "email": u.email,
        })
    return {"success": True, "data": users, "count": len(users)}


@router.post("")
async def create_user(req: CreateUserRequest, admin: dict = Depends(require_admin)):
    """Create a new user with any role. Admin only."""
    try:
        user = user_store.create_user(
            username=req.username,
            password=req.password,
            role=req.role,
            email=req.email,
        )
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=str(e))

    return {
        "success": True,
        "data": {
            "user_id": user.user_id,
            "username": user.username,
            "role": user.role,
            "email": user.email,
        },
    }


@router.delete("/{username}")
async def delete_user(username: str, admin: dict = Depends(require_admin)):
    """Delete a user. Admin only. Cannot delete self."""
    user = user_store.get_by_username(username)
    if user is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    if user.user_id == admin.get("user_id"):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Cannot delete yourself")

    del user_store._users[username]
    return {"success": True, "message": f"User '{username}' deleted"}
