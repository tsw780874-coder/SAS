"""
GET /api/v1/admin/dashboard — Real admin dashboard stats.
"""
from fastapi import APIRouter, Depends
from auth.dependencies import require_admin
from auth.models import user_store
from rag.pipeline import RAGPipeline

router = APIRouter(prefix="/api/v1/admin/dashboard", tags=["admin:dashboard"])

# Shared RAG pipeline
_rag_pipeline: RAGPipeline | None = None


def _get_rag():
    global _rag_pipeline
    if _rag_pipeline is None:
        _rag_pipeline = RAGPipeline()
    return _rag_pipeline


@router.get("")
async def dashboard_stats(admin: dict = Depends(require_admin)):
    """Return real-time admin dashboard statistics."""

    # User stats
    users = list(user_store._users.values())
    user_count = len(users)
    admin_count = sum(1 for u in users if u.role == "admin")

    # RAG stats
    rag = _get_rag()
    rag_stats = rag.stats

    # Model stats (from health)
    models_available = [
        "deepseek-v4-pro",
        "deepseek-v4-flash",
        "qwen3.7-max",
        "qwen3.7-plus",
        "groq",
    ]

    # Recent activity (from backend state)
    import datetime
    now = datetime.datetime.now().isoformat()

    return {
        "success": True,
        "data": {
            "users": {
                "total": user_count,
                "admins": admin_count,
                "regular": user_count - admin_count,
            },
            "rag": {
                "total_chunks": rag_stats["total_chunks"],
                "embedding_model": rag_stats["embedding_model"],
                "embedding_dim": rag_stats["embedding_dim"],
            },
            "models": {
                "available": len(models_available),
                "list": models_available,
            },
            "system": {
                "timestamp": now,
            },
        },
    }
