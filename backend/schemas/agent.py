"""
Agent Output Schema — THE contract between Agent Engine and Frontend UI.

Every field here MUST have a corresponding TypeScript interface in the frontend.
DO NOT add/remove fields without updating the frontend contract.

Frontend mapping:
  StrategyOutput → Chat page, Dashboard, Strategy display
  AgentDecision  → Reusable sub-component across all pages
  RiskControl    → Risk page (/app/risk)
  BacktestMetrics → Backtest page (/app/backtest)
"""
from pydantic import BaseModel, Field
from typing import Literal, Optional
from enum import Enum


class ActionType(str, Enum):
    BUY = "BUY"
    SELL = "SELL"
    HOLD = "HOLD"


class RiskLevel(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"


class AgentStep(BaseModel):
    """Single reasoning step from an Agent."""
    agent: str = Field(..., description="Agent name: Planner | Analyst | Risk")
    action: str = Field(..., description="What this step did")
    status: Literal["ok", "fail", "running"] = Field(default="ok")
    detail: Optional[str] = Field(default=None, description="Additional context on failure")


class RiskControl(BaseModel):
    """Risk Agent output — has final veto power."""
    approved: bool = Field(..., description="Whether the trade passes risk checks")
    reason: str = Field(default="", description="Risk assessment rationale")
    risk_level: RiskLevel = Field(default=RiskLevel.MEDIUM)
    max_position_pct: float = Field(default=20.0, ge=0, le=100, description="Max position size as % of portfolio")
    stop_loss_pct: float = Field(default=5.0, ge=0, description="Stop-loss threshold %")


class BacktestMetrics(BaseModel):
    """Backtest results for strategy validation."""
    sharpe_ratio: float = Field(default=0.0)
    max_drawdown: float = Field(default=0.0, description="Maximum drawdown as negative %")
    win_rate: float = Field(default=0.0, ge=0, le=100)
    total_trades: int = Field(default=0)
    total_return_pct: float = Field(default=0.0)


class StrategyOutput(BaseModel):
    """
    PRIMARY CONTRACT: This is the output every Agent pipeline must produce.
    Frontend renders UI directly from this structure.
    """
    symbol: str = Field(..., description="Stock ticker, e.g. NVDA")
    action: ActionType = Field(..., description="BUY | SELL | HOLD")
    confidence: float = Field(default=0.0, ge=0.0, le=1.0, description="0.0 to 1.0")
    entry_price: float = Field(default=0.0)
    take_profit: float = Field(default=0.0)
    stop_loss: float = Field(default=0.0)
    position_size: float = Field(default=0.0, description="Number of shares or contracts")
    risk_level: RiskLevel = Field(default=RiskLevel.MEDIUM)
    strategy_type: str = Field(default="", description="momentum | mean_reversion | ml_ensemble")

    # ── Traceability ──
    reasoning: list[str] = Field(default_factory=list, description="Step-by-step reasoning chain")
    reasoning_steps: list[AgentStep] = Field(default_factory=list, description="Structured agent trace")
    data_sources: list[str] = Field(default_factory=list, description="stock_data | news | rag | sentiment")

    # ── Risk ──
    risk_control: RiskControl = Field(default_factory=RiskControl)

    # ── Backtest ──
    backtest_metrics: Optional[BacktestMetrics] = Field(default=None)

    # ── Metadata ──
    model_used: str = Field(default="", description="Primary LLM used for decision")
    execution_time_ms: float = Field(default=0.0, description="Total pipeline latency")
    trace_id: str = Field(default="", description="Unique trace for log correlation")
    quota_remaining: int = Field(default=-1, description="Remaining AI inference quota (-1 = unlimited)")
