"""
GET    /api/v1/sessions          — List user's chat sessions
POST   /api/v1/sessions          — Create new session
GET    /api/v1/sessions/{id}     — Get session messages
DELETE /api/v1/sessions/{id}     — Delete session
"""
import time
import uuid
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from auth.dependencies import get_current_user

router = APIRouter(prefix="/api/v1/sessions", tags=["sessions"])


# ── In-memory session store (replace with DB in production) ──

class SessionStore:
    """Simple in-memory session + message store."""

    def __init__(self):
        self._sessions: dict[str, dict] = {}  # session_id → session meta
        self._messages: dict[str, list[dict]] = {}  # session_id → messages

    def create(self, user_id: str, title: str = "新对话") -> dict:
        sid = f"sess_{uuid.uuid4().hex[:8]}"
        now = int(time.time())
        session = {
            "id": sid,
            "user_id": user_id,
            "title": title,
            "created_at": now,
            "updated_at": now,
            "message_count": 0,
            "last_message": "",
        }
        self._sessions[sid] = session
        self._messages[sid] = []
        return session

    def list_by_user(self, user_id: str) -> list[dict]:
        return sorted(
            [s for s in self._sessions.values() if s["user_id"] == user_id],
            key=lambda s: s["updated_at"],
            reverse=True,
        )

    def get(self, session_id: str) -> Optional[dict]:
        return self._sessions.get(session_id)

    def get_messages(self, session_id: str) -> list[dict]:
        return self._messages.get(session_id, [])

    def add_message(self, session_id: str, role: str, content: str, data: Optional[dict] = None):
        if session_id not in self._sessions:
            return
        msg = {
            "role": role,
            "content": content,
            "data": data,
            "timestamp": int(time.time()),
        }
        self._messages[session_id].append(msg)
        self._sessions[session_id]["message_count"] = len(self._messages[session_id])
        self._sessions[session_id]["last_message"] = content[:100]
        self._sessions[session_id]["updated_at"] = int(time.time())

    def delete(self, session_id: str, user_id: str) -> bool:
        session = self._sessions.get(session_id)
        if session is None or session["user_id"] != user_id:
            return False
        del self._sessions[session_id]
        self._messages.pop(session_id, None)
        return True


store = SessionStore()


# ── Schemas ──

class CreateSessionRequest(BaseModel):
    title: str = Field(default="新对话", max_length=200)


class AddMessageRequest(BaseModel):
    role: str = Field(..., pattern="^(user|assistant)$")
    content: str = Field(..., min_length=1)
    data: Optional[dict] = None


# ── Endpoints ──

@router.get("")
async def list_sessions(current_user: dict = Depends(get_current_user)):
    """List all chat sessions for the current user."""
    user_id = current_user["user_id"]
    sessions = store.list_by_user(user_id)
    return {"success": True, "data": sessions}


@router.post("")
async def create_session(
    req: CreateSessionRequest,
    current_user: dict = Depends(get_current_user),
):
    """Create a new chat session."""
    session = store.create(current_user["user_id"], req.title)
    return {"success": True, "data": session}


@router.get("/{session_id}")
async def get_session(
    session_id: str,
    current_user: dict = Depends(get_current_user),
):
    """Get a session with all messages."""
    session = store.get(session_id)
    if session is None:
        raise HTTPException(status_code=404, detail="Session not found")
    if session["user_id"] != current_user["user_id"]:
        raise HTTPException(status_code=403, detail="Access denied")

    messages = store.get_messages(session_id)
    return {"success": True, "data": {"session": session, "messages": messages}}


@router.delete("/{session_id}")
async def delete_session(
    session_id: str,
    current_user: dict = Depends(get_current_user),
):
    """Delete a session."""
    deleted = store.delete(session_id, current_user["user_id"])
    if not deleted:
        raise HTTPException(status_code=404, detail="Session not found or access denied")
    return {"success": True, "message": "Session deleted"}


# ── Internal helper (used by chat endpoint) ──

def save_chat_message(
    session_id: str,
    user_message: str,
    assistant_response: str,
    agent_data: Optional[dict] = None,
):
    """Save a user-assistant message pair to a session. Creates session if needed."""
    if session_id not in store._sessions:
        store.create("system", "Auto-created session")
        # Recreate with the right session_id
        store._sessions[session_id] = {
            "id": session_id,
            "user_id": "system",
            "title": user_message[:50],
            "created_at": int(time.time()),
            "updated_at": int(time.time()),
            "message_count": 0,
            "last_message": "",
        }
        store._messages[session_id] = []

    store.add_message(session_id, "user", user_message)
    store.add_message(session_id, "assistant", assistant_response, agent_data)
