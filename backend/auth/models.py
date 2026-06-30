"""
User model and test account store.
Production: replace with database (PostgreSQL / SQLite).
"""
from dataclasses import dataclass, field
from typing import Optional
import hashlib
import secrets


@dataclass
class User:
    user_id: str
    username: str
    password_hash: str
    role: str  # "admin" | "user"
    email: str = ""


# ── In-memory user store (dev/test only) ──
# Production: replace with DB queries

def _hash(password: str) -> str:
    """Simple SHA256 hash with salt (dev only — use bcrypt in production)."""
    return hashlib.sha256(f"sas_salt_{password}".encode()).hexdigest()


# Default test accounts per system spec §13.1
DEFAULT_USERS: dict[str, User] = {
    "admin": User(
        user_id="usr_admin_001",
        username="admin",
        password_hash=_hash("admin123"),
        role="admin",
        email="admin@sasquant.io",
    ),
    "user": User(
        user_id="usr_user_001",
        username="user",
        password_hash=_hash("user123"),
        role="user",
        email="user@sasquant.io",
    ),
}


class UserStore:
    """Simple user store. Replace with DB in production."""

    def __init__(self):
        self._users: dict[str, User] = dict(DEFAULT_USERS)

    def authenticate(self, username: str, password: str) -> Optional[User]:
        """Verify credentials. Returns User if valid, None otherwise."""
        user = self._users.get(username)
        if user is None:
            return None
        if user.password_hash != _hash(password):
            return None
        return user

    def get_by_username(self, username: str) -> Optional[User]:
        return self._users.get(username)

    def create_user(self, username: str, password: str, role: str = "user", email: str = "") -> User:
        """Register a new user. Returns None if username taken."""
        if username in self._users:
            raise ValueError(f"Username '{username}' already exists")
        uid = f"usr_{secrets.token_hex(4)}"
        user = User(
            user_id=uid,
            username=username,
            password_hash=_hash(password),
            role=role,
            email=email,
        )
        self._users[username] = user
        return user


# Global singleton for dev
user_store = UserStore()
