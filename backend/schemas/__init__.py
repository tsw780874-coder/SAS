"""
SAS Schemas — Single Source of Truth for Frontend-Backend Contract
All schemas are Pydantic models. Frontend TypeScript interfaces MUST match these.
"""
from schemas.agent import (
    RiskControl,
    BacktestMetrics,
    StrategyOutput,
    AgentStep,
)
from schemas.request import (
    ChatRequest,
    StockRequest,
    StrategyRequest,
)
from schemas.response import (
    APIResponse,
    ErrorResponse,
)

__all__ = [
    "AgentStep",
    "RiskControl",
    "BacktestMetrics",
    "StrategyOutput",
    "ChatRequest",
    "StockRequest",
    "StrategyRequest",
    "APIResponse",
    "ErrorResponse",
]
