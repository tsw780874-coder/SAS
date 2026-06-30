"""
POST /api/v1/backtest — Standalone backtest endpoint.
Runs strategy validation against historical data and returns metrics.
"""
from fastapi import APIRouter
from pydantic import BaseModel, Field
from tools.backtest_tool import run_backtest
from schemas.response import APIResponse

router = APIRouter(prefix="/api/v1")


class BacktestRequest(BaseModel):
    symbol: str = Field(..., min_length=1, max_length=10)
    strategy_type: str = Field(default="momentum")
    initial_capital: float = Field(default=100000.0, gt=0)
    position_size_pct: float = Field(default=20.0, ge=1, le=100)
    stop_loss_pct: float = Field(default=5.0, ge=0.5, le=50)
    take_profit_pct: float = Field(default=15.0, ge=1, le=100)
    period_days: int = Field(default=365, ge=30, le=3650)


@router.post("/backtest")
async def backtest(req: BacktestRequest):
    """Run a standalone strategy backtest."""
    result = run_backtest(
        symbol=req.symbol,
        strategy_type=req.strategy_type,
        initial_capital=req.initial_capital,
        position_size_pct=req.position_size_pct,
        stop_loss_pct=req.stop_loss_pct,
        take_profit_pct=req.take_profit_pct,
        period_days=req.period_days,
    )
    return APIResponse(
        success=True,
        data={
            "symbol": req.symbol,
            "strategy": req.strategy_type,
            "sharpe_ratio": result.sharpe_ratio,
            "max_drawdown": result.max_drawdown,
            "win_rate": result.win_rate,
            "total_return_pct": result.total_return_pct,
            "total_trades": result.total_trades,
            "benchmark_return_pct": result.benchmark_return_pct,
            "alpha": result.alpha,
        },
    )
