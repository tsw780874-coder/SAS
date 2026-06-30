"""Risk Agent Unit Tests"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))

from agents.risk import RiskAgent


class MockLLM:
    def invoke(self, messages, **kwargs):
        class Resp:
            content = '''```json
{"approved":true,"reason":"All checks passed","risk_level":"low","max_position_pct":20.0,"stop_loss_pct":5.0}
```'''
        return Resp()


def test_risk_approves_clean_trade():
    agent = RiskAgent(MockLLM())
    result = agent.execute({
        "analyst_output": {"action": "BUY", "confidence": 0.85, "symbol": "NVDA", "entry_price": 142.0},
        "stock_data": {"current_price": 142.0, "volume": 50000000, "beta": 1.2},
        "strategy_config": {"position_size_pct": 15.0, "stop_loss_pct": 5.0},
    })
    assert result["approved"] is True
    assert "risk_level" in result


def test_risk_rejects_low_confidence():
    """Hard check: confidence < 0.5 must be auto-rejected."""
    agent = RiskAgent(MockLLM())
    result = agent.execute({
        "analyst_output": {"action": "BUY", "confidence": 0.3, "symbol": "TSLA"},
        "stock_data": {"current_price": 240.0},
        "strategy_config": {"position_size_pct": 20.0, "stop_loss_pct": 5.0},
    })
    assert result["approved"] is False, "Must reject on low confidence"
    assert "LOW_CONFIDENCE" in result.get("reason", "")


def test_risk_rejects_no_data():
    """Hard check: no stock data = auto-reject."""
    agent = RiskAgent(MockLLM())
    result = agent.execute({
        "analyst_output": {"action": "BUY", "confidence": 0.8, "symbol": "AAPL"},
        "stock_data": {},
        "strategy_config": {"position_size_pct": 20.0, "stop_loss_pct": 5.0},
    })
    assert result["approved"] is False, "Must reject on missing data"
    assert "DATA_INSUFFICIENT" in result.get("reason", "")


def test_risk_rejects_oversized_position():
    """Hard check: position > 20% = auto-reject."""
    agent = RiskAgent(MockLLM())
    result = agent.execute({
        "analyst_output": {"action": "BUY", "confidence": 0.9, "symbol": "MSFT"},
        "stock_data": {"current_price": 400.0, "volume": 20000000},
        "strategy_config": {"position_size_pct": 35.0, "stop_loss_pct": 5.0},
    })
    assert result["approved"] is False, "Must reject oversized position"


if __name__ == "__main__":
    test_risk_approves_clean_trade()
    test_risk_rejects_low_confidence()
    test_risk_rejects_no_data()
    test_risk_rejects_oversized_position()
    print("✓ All Risk Agent tests passed.")
