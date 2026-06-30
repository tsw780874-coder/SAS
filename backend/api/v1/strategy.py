"""
POST /api/v1/strategy — Strategy generation + backtest
Delegates to workflows/sas_workflow.py.
"""
from fastapi import APIRouter, HTTPException
from schemas.request import StrategyRequest
from schemas.response import StrategyResponse
from workflows.sas_workflow import execute, WorkflowContext

router = APIRouter(prefix="/api/v1")


@router.post("/strategy", response_model=StrategyResponse)
async def generate_strategy(req: StrategyRequest):
    """Generate and optionally backtest a trading strategy."""
    ctx = WorkflowContext(
        query=f"Generate {req.strategy_type} strategy for {req.symbol}",
        symbol=req.symbol,
        strategy_type=req.strategy_type,
        position_size_pct=req.position_size_pct,
        stop_loss_pct=req.stop_loss_pct,
        take_profit_pct=req.take_profit_pct,
        use_rag=False,
        run_backtest=req.run_backtest,
    )
    output = execute(ctx)
    return StrategyResponse(success=True, trace_id=output.trace_id, data=output)
