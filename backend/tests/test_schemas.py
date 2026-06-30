"""
Tests: Schema validation — the contract between frontend and backend.

Run: pytest tests/test_schemas.py -v
"""
import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from schemas.agent import StrategyOutput, RiskControl, BacktestMetrics, ActionType, RiskLevel


def test_strategy_output_valid_buy():
    """A valid BUY decision should pass all schema checks."""
    output = StrategyOutput(
        symbol="NVDA",
        action=ActionType.BUY,
        confidence=0.85,
        entry_price=142.30,
        take_profit=165.00,
        stop_loss=135.00,
        position_size=2400.0,
        risk_level=RiskLevel.LOW,
        strategy_type="momentum",
        reasoning=["Strong earnings beat", "Bullish sentiment"],
        data_sources=["stock_data", "news", "sentiment"],
        risk_control=RiskControl(approved=True, reason="All checks passed", risk_level=RiskLevel.LOW),
        backtest_metrics=BacktestMetrics(sharpe_ratio=2.1, max_drawdown=-3.5, win_rate=65.0),
    )
    assert output.action == ActionType.BUY
    assert output.confidence == 0.85
    assert output.risk_control.approved is True


def test_strategy_output_hold_on_risk_reject():
    """When Risk rejects, action should be HOLD with zero position."""
    output = StrategyOutput(
        symbol="TSLA",
        action=ActionType.HOLD,
        confidence=0.0,
        position_size=0.0,
        risk_level=RiskLevel.HIGH,
        risk_control=RiskControl(approved=False, reason="Data insufficient", risk_level=RiskLevel.HIGH),
    )
    assert output.action == ActionType.HOLD
    assert output.position_size == 0.0
    assert output.risk_control.approved is False
    assert "insufficient" in output.risk_control.reason.lower()


def test_strategy_output_serialization():
    """Output must serialize to JSON matching frontend contract."""
    output = StrategyOutput(
        symbol="AAPL",
        action=ActionType.HOLD,
        confidence=0.5,
        risk_control=RiskControl(approved=False, reason="Test"),
    )
    d = output.model_dump()
    assert d["symbol"] == "AAPL"
    assert d["action"] == "HOLD"
    assert "risk_control" in d
    assert d["risk_control"]["approved"] is False


def test_backtest_metrics_defaults():
    """Backtest metrics must have sensible defaults."""
    m = BacktestMetrics()
    assert m.sharpe_ratio == 0.0
    assert m.max_drawdown == 0.0
    assert m.win_rate == 0.0
    assert m.total_trades == 0


def test_action_enum_values():
    """ActionType must only allow BUY, SELL, HOLD."""
    assert ActionType.BUY.value == "BUY"
    assert ActionType.SELL.value == "SELL"
    assert ActionType.HOLD.value == "HOLD"


def test_risk_level_values():
    """RiskLevel must only allow low, medium, high."""
    assert RiskLevel.LOW.value == "low"
    assert RiskLevel.MEDIUM.value == "medium"
    assert RiskLevel.HIGH.value == "high"


if __name__ == "__main__":
    test_strategy_output_valid_buy()
    test_strategy_output_hold_on_risk_reject()
    test_strategy_output_serialization()
    test_backtest_metrics_defaults()
    test_action_enum_values()
    test_risk_level_values()
    print("All schema tests passed.")
