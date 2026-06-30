"""
SAS Agent Workflow — the core orchestration pipeline.

Planner → Tools → Analyst → Risk → StrategyOutput

Reused by:
  - api/v1/chat.py (POST /api/v1/chat)
  - api/v1/strategy.py (POST /api/v1/strategy)

Single source of truth for the Agent execution pipeline.
"""
import time
import uuid
from typing import Optional
from dataclasses import dataclass

from router.multi_llm import ModelRouter
from agents.planner import PlannerAgent
from agents.analyst import AnalystAgent
from agents.risk import RiskAgent
from tools.stock_data import fetch_stock_data
from tools.news import fetch_news
from tools.sentiment import analyze_sentiment
from schemas.agent import (
    StrategyOutput, RiskControl, BacktestMetrics,
    ActionType, RiskLevel, AgentStep,
)
from rag.pipeline import RAGPipeline
from tools.backtest_tool import run_backtest

model_router = ModelRouter()
rag_pipeline = RAGPipeline()


@dataclass
class WorkflowContext:
    """Input context for the SAS workflow."""
    query: str
    symbol: Optional[str] = None
    strategy_type: str = "momentum"
    position_size_pct: float = 20.0
    stop_loss_pct: float = 5.0
    take_profit_pct: float = 15.0
    use_rag: bool = True
    run_backtest: bool = False
    session_id: Optional[str] = None


def execute(ctx: WorkflowContext) -> StrategyOutput:
    """
    Execute the full SAS Agent pipeline.

    Returns a StrategyOutput ready for frontend rendering.
    On any failure, returns HOLD with the error reason.
    """
    trace_id = f"trace_{uuid.uuid4().hex[:8]}"
    t_start = time.perf_counter()
    steps: list[AgentStep] = []

    try:
        # ── Step 1: Planner ──
        planner_llm = model_router.route_for_planner()
        planner = PlannerAgent(planner_llm)
        plan = planner.execute({"query": ctx.query, "symbol": ctx.symbol})
        symbols = plan.get("symbols", [ctx.symbol] if ctx.symbol else [])
        symbol = symbols[0] if symbols else "SPY"
        steps.append(AgentStep(agent="Planner", action=f"Decomposed query into {len(plan.get('tasks', []))} tasks"))

        # ── Step 2: Tool Execution ──
        stock_data = fetch_stock_data(symbol)
        if stock_data.get("error"):
            return _hold(symbol, f"Data unavailable: {stock_data['error']}", steps, trace_id, t_start)

        news_items = fetch_news(symbol)
        sentiment = analyze_sentiment(
            [n.get("title", "") for n in news_items] if news_items else [ctx.query]
        )
        rag_result = rag_pipeline.search(ctx.query, top_k=5) if ctx.use_rag else {"chunks": [], "hit_rate": 0.0}
        steps.append(AgentStep(agent="Tools", action=f"Fetched stock data, {len(news_items)} news, sentiment={sentiment.get('sentiment_label', 'N/A')}"))

        # ── Step 3: Analyst ──
        analyst_llm = model_router.route_for_analyst(
            "earnings" if rag_result.get("chunks") else "general"
        )
        analyst = AnalystAgent(analyst_llm)
        analyst_result = analyst.execute({
            "symbol": symbol,
            "stock_data": stock_data,
            "news_data": news_items,
            "sentiment_data": sentiment,
            "rag_data": rag_result.get("chunks", []),
            "strategy_type": ctx.strategy_type,
        })
        steps.append(AgentStep(agent="Analyst", action=f"Analysis complete, action={analyst_result.get('action', 'HOLD')}, confidence={analyst_result.get('confidence', 0)}"))

        # ── Step 4: Risk ──
        risk_llm = model_router.route_for_risk()
        risk = RiskAgent(risk_llm)
        risk_result = risk.execute({
            "analyst_output": analyst_result,
            "stock_data": stock_data,
            "strategy_config": {
                "position_size_pct": ctx.position_size_pct,
                "stop_loss_pct": ctx.stop_loss_pct,
            },
        })
        approved = risk_result.get("approved", False)
        steps.append(AgentStep(
            agent="Risk",
            action=f"{'Approved' if approved else 'Vetoed'}: {risk_result.get('reason', '')[:100]}",
            status="ok" if approved else "fail",
        ))

        # ── Step 5: Build Output ──
        action = analyst_result.get("action", "HOLD") if approved else "HOLD"

        backtest = None
        if ctx.run_backtest:
            bt_result = run_backtest(
                symbol=symbol,
                strategy_type=ctx.strategy_type,
                position_size_pct=ctx.position_size_pct,
                stop_loss_pct=ctx.stop_loss_pct,
                take_profit_pct=ctx.take_profit_pct,
            )
            backtest = BacktestMetrics(
                sharpe_ratio=bt_result.sharpe_ratio,
                max_drawdown=bt_result.max_drawdown,
                win_rate=bt_result.win_rate,
                total_trades=bt_result.total_trades,
                total_return_pct=bt_result.total_return_pct,
            )

        def _safe_float(val, default=0.0):
            try:
                return float(val) if val is not None else default
            except (ValueError, TypeError):
                return default

        return StrategyOutput(
            symbol=symbol,
            action=ActionType(action) if action in ("BUY", "SELL", "HOLD") else ActionType.HOLD,
            confidence=round(_safe_float(analyst_result.get("confidence", 0)), 3) if approved else 0.0,
            entry_price=_safe_float(analyst_result.get("entry_price", 0)),
            take_profit=_safe_float(analyst_result.get("take_profit", 0)),
            stop_loss=_safe_float(analyst_result.get("stop_loss", 0)),
            position_size=_safe_float(analyst_result.get("position_size", 0)) if approved else 0.0,
            risk_level=RiskLevel(risk_result.get("risk_level", "high")),
            strategy_type=analyst_result.get("strategy_type", ctx.strategy_type),
            reasoning=analyst_result.get("reasoning", []),
            reasoning_steps=steps,
            data_sources=["stock_data", "news", "sentiment"] + (["rag"] if rag_result.get("chunks") else []),
            risk_control=RiskControl(
                approved=approved,
                reason=risk_result.get("reason", ""),
                risk_level=RiskLevel(risk_result.get("risk_level", "high")),
            ),
            backtest_metrics=backtest,
            model_used=f"{getattr(planner_llm, 'model_name', 'deepseek')} + {getattr(analyst_llm, 'model_name', 'qwen')} + {getattr(risk_llm, 'model_name', 'deepseek')}",
            execution_time_ms=round((time.perf_counter() - t_start) * 1000, 1),
            trace_id=trace_id,
        )

    except Exception as e:
        return _hold(ctx.symbol or "unknown", f"Pipeline error: {str(e)}", steps, trace_id, t_start)


def _hold(symbol: str, reason: str, steps: list, trace_id: str, t_start: float) -> StrategyOutput:
    """Create a HOLD output for error/data-failure scenarios."""
    return StrategyOutput(
        symbol=symbol,
        action=ActionType.HOLD,
        confidence=0.0,
        risk_level=RiskLevel.HIGH,
        reasoning=[reason],
        reasoning_steps=steps,
        risk_control=RiskControl(approved=False, reason=reason, risk_level=RiskLevel.HIGH),
        trace_id=trace_id,
        execution_time_ms=round((time.perf_counter() - t_start) * 1000, 1),
    )
