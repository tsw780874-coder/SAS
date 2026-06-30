"""
POST /api/v1/chat — Multi-Agent Chat Pipeline
Delegates to workflows/sas_workflow.py (single source of truth).

Includes free-tier quota enforcement: regular users get 20 free calls.
"""
from fastapi import APIRouter, Depends
from schemas.request import ChatRequest
from schemas.response import ChatResponse
from workflows.sas_workflow import execute, WorkflowContext
from auth.quota import check_quota, consume_quota

router = APIRouter(prefix="/api/v1")


@router.post("/chat", response_model=ChatResponse)
async def chat(req: ChatRequest, current_user: dict = Depends(check_quota)):
    """Full SAS Agent Pipeline: Planner -> Tools -> Analyst -> Risk -> Output.

    Regular users: limited to 20 free calls. Admins: unlimited.
    """
    ctx = WorkflowContext(
        query=req.message,
        symbol=req.symbol,
        use_rag=req.use_rag,
        run_backtest=req.use_backtest,
    )
    output = execute(ctx)

    # Consume quota after successful execution (admins not counted)
    user_id = current_user.get("user_id", "")
    role = current_user.get("role", "user")
    remaining = consume_quota(user_id, role)
    output.quota_remaining = remaining

    return ChatResponse(
        success=output.action != "HOLD" or output.confidence > 0,
        trace_id=output.trace_id,
        data=output,
        quota_remaining=remaining,
    )


@router.get("/quota")
async def get_quota(current_user: dict = Depends(check_quota)):
    """Get current user's remaining AI inference quota."""
    from auth.quota import quota_store

    user_id = current_user.get("user_id", "")
    role = current_user.get("role", "user")
    used = quota_store.get_used(user_id)
    remaining = quota_store.get_remaining(user_id, role)

    return {
        "success": True,
        "data": {
            "used": used,
            "limit": 20 if role != "admin" else None,
            "remaining": remaining,  # -1 = unlimited
            "role": role,
        },
    }
