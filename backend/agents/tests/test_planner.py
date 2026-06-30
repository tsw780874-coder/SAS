"""Planner Agent Unit Tests"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))

from agents.planner import PlannerAgent


class MockLLM:
    """Mock LLM that returns a valid plan JSON."""
    def invoke(self, messages, **kwargs):
        class Resp:
            content = '''```json
{
  "tasks": [
    {"step":1,"agent":"tool","action":"Fetch NVDA stock data","tool":"stock_data","model":null,"reason":"Need price data"},
    {"step":2,"agent":"analyst","action":"Analyze NVDA","tool":null,"model":"qwen-max","reason":"Financial analysis"},
    {"step":3,"agent":"risk","action":"Risk assessment","tool":null,"model":"deepseek-pro","reason":"Mandatory risk check"}
  ],
  "symbols":["NVDA"],
  "requires_backtest":false,
  "rag_query":null
}
```'''
        return Resp()


def test_planner_decomposes_query():
    agent = PlannerAgent(MockLLM())
    result = agent.execute({"query": "分析NVDA", "symbol": "NVDA"})
    assert "tasks" in result
    assert len(result["tasks"]) == 3
    assert result["symbols"] == ["NVDA"]


def test_planner_includes_risk_step():
    agent = PlannerAgent(MockLLM())
    result = agent.execute({"query": "测试", "symbol": ""})
    tasks = result["tasks"]
    risk_steps = [t for t in tasks if t["agent"] == "risk"]
    assert len(risk_steps) >= 1, "Planner must always include risk step"


def test_planner_extracts_symbols():
    agent = PlannerAgent(MockLLM())
    result = agent.execute({"query": "分析TSLA和AAPL", "symbol": "TSLA"})
    assert len(result.get("symbols", [])) > 0


if __name__ == "__main__":
    test_planner_decomposes_query()
    test_planner_includes_risk_step()
    test_planner_extracts_symbols()
    print("✓ All Planner Agent tests passed.")
