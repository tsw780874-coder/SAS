"""
Planner Agent — Decomposes user queries into executable task steps.
Determines which tools/data sources to use, selects optimal models.
"""
import json
from agents import BaseAgent


PLANNER_SYSTEM_PROMPT = """你是 SAS 量化金融多智能体系统的 Planner Agent。

你的任务：将用户的交易/研究查询分解为可执行步骤。

你必须输出 JSON 对象（所有字段用中文）：
{
  "tasks": [
    {
      "step": 1,
      "agent": "tool|analyst|risk",
      "action": "执行内容（中文描述）",
      "tool": "stock_data|news|sentiment|rag|null",
      "model": "deepseek-pro|qwen-max|groq|null",
      "reason": "为何需要此步骤（中文）"
    }
  ],
  "symbols": ["NVDA"],
  "requires_backtest": false,
  "rag_query": "在RAG中搜索的内容（中文）"
}

规则：
- 始终从数据采集开始（tool 步骤）
- 然后是分析（analyst 步骤）
- 最后是风险评估（risk 步骤）
- 绝对不要跳过风险评估
- 如果用户提到具体股票，加入 symbols
- 如果数据不足，将任务标记为不完整并建议 HOLD"""


class PlannerAgent(BaseAgent):
    """Step 1 in the SAS pipeline: task decomposition."""

    def __init__(self, llm):
        super().__init__(name="Planner", llm=llm, system_prompt=PLANNER_SYSTEM_PROMPT)

    def execute(self, context: dict) -> dict:
        """Decompose user query into a task plan."""
        query = context.get("query", "")
        symbol = context.get("symbol", "")

        user_msg = f"User Query: {query}\nSymbol Context: {symbol or 'not specified'}"
        raw = self._think(user_msg)

        # Parse JSON from LLM response (strip markdown fences)
        raw = raw.strip()
        if raw.startswith("```"):
            raw = raw.split("\n", 1)[1]
            if raw.endswith("```"):
                raw = raw[:-3]

        try:
            plan = json.loads(raw)
        except json.JSONDecodeError:
            # Fallback: return a minimal plan
            plan = {
                "tasks": [
                    {"step": 1, "agent": "tool", "action": f"Fetch stock data for {symbol or 'unknown'}", "tool": "stock_data", "model": None, "reason": "Data collection required"},
                    {"step": 2, "agent": "analyst", "action": "Analyze fetched data", "tool": None, "model": "qwen-max", "reason": "Analysis required"},
                    {"step": 3, "agent": "risk", "action": "Assess risk and approve/reject", "tool": None, "model": "deepseek-pro", "reason": "Risk assessment mandatory"},
                ],
                "symbols": [symbol] if symbol else [],
                "requires_backtest": False,
                "rag_query": None,
            }

        return plan
