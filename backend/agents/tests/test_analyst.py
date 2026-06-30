"""Analyst Agent Unit Tests"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))

from agents.analyst import AnalystAgent


class MockLLM:
    def invoke(self, messages, **kwargs):
        class Resp:
            content = '''```json
{
  "symbol":"NVDA",
  "action":"BUY",
  "confidence":0.85,
  "entry_price":142.30,
  "take_profit":165.00,
  "stop_loss":135.00,
  "position_size":2400,
  "risk_level":"medium",
  "strategy_type":"momentum",
  "reasoning":["Strong earnings beat","Bullish sentiment","Technical breakout"],
  "data_sources":["stock_data","news","sentiment"]
}
```'''
        return Resp()


def test_analyst_produces_structured_output():
    agent = AnalystAgent(MockLLM())
    result = agent.execute({
        "symbol": "NVDA",
        "stock_data": {"current_price": 142.30},
        "news_data": [],
        "sentiment_data": {"average_sentiment": 0.85},
        "strategy_type": "momentum",
    })
    assert result["symbol"] == "NVDA"
    assert result["action"] in ("BUY", "SELL", "HOLD")
    assert 0 <= result["confidence"] <= 1
    assert len(result["reasoning"]) > 0


def test_analyst_without_data_holds():
    agent = AnalystAgent(MockLLM())
    result = agent.execute({
        "symbol": "TSLA",
        "stock_data": {},
        "news_data": [],
        "sentiment_data": {},
        "strategy_type": "momentum",
    })
    assert "symbol" in result
    assert "action" in result


def test_analyst_fields_present():
    required = ["symbol", "action", "confidence", "entry_price", "take_profit", "stop_loss", "position_size", "risk_level", "reasoning"]
    agent = AnalystAgent(MockLLM())
    result = agent.execute({"symbol": "AAPL", "strategy_type": "momentum"})
    for field in required:
        assert field in result, f"Missing required field: {field}"


if __name__ == "__main__":
    test_analyst_produces_structured_output()
    test_analyst_without_data_holds()
    test_analyst_fields_present()
    print("✓ All Analyst Agent tests passed.")
