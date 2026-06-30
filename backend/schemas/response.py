"""API Response Schemas"""
from pydantic import BaseModel, Field
from typing import Optional, Any
from schemas.agent import StrategyOutput


class APIResponse(BaseModel):
    """Standard API response wrapper."""
    success: bool = Field(default=True)
    data: Any = Field(default=None)
    error: Optional[str] = Field(default=None)
    trace_id: str = Field(default="")


class ErrorResponse(BaseModel):
    """Standardized error response."""
    success: bool = Field(default=False)
    error: str = Field(...)
    detail: Optional[str] = Field(default=None)
    code: str = Field(default="INTERNAL_ERROR")
    trace_id: str = Field(default="")


class ChatResponse(APIResponse):
    """Chat endpoint response."""
    data: Optional[StrategyOutput] = Field(default=None)
    quota_remaining: int = Field(default=-1, description="Remaining AI calls (-1=unlimited)")


class StockResponse(APIResponse):
    """Stock data endpoint response."""
    data: Optional[dict] = Field(default=None)


class StrategyResponse(APIResponse):
    """Strategy generation response."""
    data: Optional[StrategyOutput] = Field(default=None)
