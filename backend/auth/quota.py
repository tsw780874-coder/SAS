"""
AI 推理配额管理 — 普通用户免费 20 次，管理员无限制。
配额持久化到 JSON 文件，服务重启不丢失。
"""
import json
import os
import threading
from typing import Optional
from fastapi import Depends, HTTPException, status
from auth.dependencies import get_current_user

FREE_QUOTA_LIMIT = 20
QUOTA_FILE = os.path.join(os.path.dirname(__file__), "..", "quota.json")


class QuotaStore:
    """线程安全的内存 + 文件配额存储。"""

    def __init__(self):
        self._lock = threading.Lock()
        self._usage: dict[str, int] = {}
        self._load()

    def _load(self):
        try:
            if os.path.exists(QUOTA_FILE):
                with open(QUOTA_FILE, "r", encoding="utf-8") as f:
                    self._usage = json.load(f)
        except Exception:
            self._usage = {}

    def _save(self):
        try:
            with open(QUOTA_FILE, "w", encoding="utf-8") as f:
                json.dump(self._usage, f, indent=2)
        except Exception:
            pass

    def get_used(self, user_id: str) -> int:
        with self._lock:
            return self._usage.get(user_id, 0)

    def get_remaining(self, user_id: str, role: str) -> int:
        if role == "admin":
            return -1  # unlimited
        return max(0, FREE_QUOTA_LIMIT - self.get_used(user_id))

    def increment(self, user_id: str) -> int:
        with self._lock:
            current = self._usage.get(user_id, 0)
            self._usage[user_id] = current + 1
            self._save()
            return self._usage[user_id]

    def reset(self, user_id: str):
        with self._lock:
            self._usage.pop(user_id, None)
            self._save()


# 全局单例
quota_store = QuotaStore()


def check_quota(current_user: dict = Depends(get_current_user)) -> dict:
    """
    检查 AI 推理配额。管理员无限制，普通用户限制 20 次。
    """
    user_id = current_user.get("user_id", "")
    role = current_user.get("role", "user")

    # 管理员无限制
    if role == "admin":
        return current_user

    used = quota_store.get_used(user_id)
    remaining = FREE_QUOTA_LIMIT - used

    if remaining <= 0:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail={
                "error": "QUOTA_EXCEEDED",
                "reason": f"免费推理额度已用完（{FREE_QUOTA_LIMIT}/{FREE_QUOTA_LIMIT}）。请联系管理员升级。",
                "used": used,
                "limit": FREE_QUOTA_LIMIT,
                "remaining": 0,
            },
        )

    return current_user


def consume_quota(user_id: str, role: str) -> int:
    """消费一次推理配额，返回剩余次数。管理员不计数。"""
    if role == "admin":
        return -1
    quota_store.increment(user_id)
    return quota_store.get_remaining(user_id, role)
