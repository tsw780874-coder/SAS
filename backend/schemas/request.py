"""API Request Schemas"""
from pydantic import BaseModel, Field
from typing import Optional


class ChatRequest(BaseModel):
    """POST /api/v1/chat"""
    message: str = Field(..., min_length=1, max_length=4000, description="User query")
    symbol: Optional[str] = Field(default=None, description="Stock ticker context")
    session_id: Optional[str] = Field(default=None, description="For multi-turn context")
    model_preference: Optional[str] = Field(default=None, description="Force a specific model")
    use_rag: bool = Field(default=True)
    use_backtest: bool = Field(default=False)


class StockRequest(BaseModel):
    """POST /api/v1/stock/{symbol}"""
    symbol: str = Field(..., min_length=1, max_length=10)
    period: str = Field(default="6mo", description="1d | 5d | 1mo | 6mo | 1y | 5y")
    include_news: bool = Field(default=True)
    include_sentiment: bool = Field(default=True)


class StrategyRequest(BaseModel):
    """POST /api/v1/strategy"""
    symbol: str = Field(..., min_length=1, max_length=10)
    strategy_type: str = Field(default="momentum", description="momentum | mean_reversion | ml_ensemble")
    period_days: int = Field(default=365, ge=30, le=3650)
    initial_capital: float = Field(default=100000.0, gt=0)
    position_size_pct: float = Field(default=20.0, ge=1, le=100)
    stop_loss_pct: float = Field(default=5.0, ge=0.5, le=50)
    take_profit_pct: float = Field(default=15.0, ge=1, le=100)
    run_backtest: bool = Field(default=True)
