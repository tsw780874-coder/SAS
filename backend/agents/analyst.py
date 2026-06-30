"""
Analyst Agent — Financial analysis engine.
Analyzes stocks, news, earnings, RAG content. Outputs structured investment judgment.
"""
import json
from agents import BaseAgent


ANALYST_SYSTEM_PROMPT = """你是 SAS 量化金融系统的 Analyst Agent。你必须用中文输出所有分析内容。

你的任务：分析金融数据并产出结构化的投资评估。

你必须输出 JSON：
{
  "symbol": "NVDA",
  "action": "BUY",
  "confidence": 0.82,
  "entry_price": 142.30,
  "take_profit": 165.00,
  "stop_loss": 135.00,
  "position_size": 2400,
  "risk_level": "medium",
  "strategy_type": "momentum",
  "reasoning": [
    "技术面（中文）: ...",
    "基本面（中文）: ...",
    "情绪面（中文）: ..."
  ],
  "data_sources": ["stock_data", "news", "sentiment"]
}

规则：
- 所有分析必须用中文撰写，引用实际数据数值
- 仅基于提供的数据，绝不编造数字
- confidence = 信号强度 × 数据完整度。技术面和基本面同时强烈看多/看空 → confidence >= 0.7；两者矛盾 → 0.4-0.6；数据严重不足 → 0.3以下
- 技术面打分：价格同时高于MA50和MA200 → 偏多(+0.2)；同时低于两者 → 偏空；价格在两者之间 → 震荡(不加分)
- entry_price 必须使用 current_price 实际值
- 止盈 = 入场价 × 1.08~1.15，止损 = 入场价 × 0.95~0.97
- reasoning 必须包含具体的均线数值、收入数据、情绪得分等实际数字
- 如果数据充足且信号明确，不要害怕给出 BUY 或 SELL 建议"""


class AnalystAgent(BaseAgent):
    """Step 3 in the SAS pipeline: financial analysis."""

    def __init__(self, llm):
        super().__init__(name="Analyst", llm=llm, system_prompt=ANALYST_SYSTEM_PROMPT)

    def execute(self, context: dict) -> dict:
        """Analyze financial context and produce investment assessment."""
        symbol = context.get("symbol", "")
        stock_data = context.get("stock_data", {})
        news_data = context.get("news_data", [])
        sentiment_data = context.get("sentiment_data", {})
        rag_data = context.get("rag_data", "")
        strategy_type = context.get("strategy_type", "momentum")

        prompt_parts = [f"Analyze {symbol} with strategy: {strategy_type}\n"]

        if stock_data:
            prompt_parts.append(f"Stock Data: {json.dumps(stock_data, default=str)[:2000]}")
        if news_data:
            prompt_parts.append(f"Recent News: {json.dumps(news_data, default=str)[:1000]}")
        if sentiment_data:
            prompt_parts.append(f"Sentiment: {json.dumps(sentiment_data)[:500]}")
        if rag_data:
            prompt_parts.append(f"RAG Context: {str(rag_data)[:2000]}")

        prompt_parts.append("\nOutput JSON analysis based on the above data.")

        raw = self._think("\n".join(prompt_parts))
        raw = raw.strip()
        if raw.startswith("```"):
            raw = raw.split("\n", 1)[1]
            if raw.endswith("```"):
                raw = raw[:-3]

        try:
            result = json.loads(raw)
        except json.JSONDecodeError:
            result = {
                "symbol": symbol,
                "action": "HOLD",
                "confidence": 0.0,
                "entry_price": 0,
                "take_profit": 0,
                "stop_loss": 0,
                "position_size": 0,
                "risk_level": "high",
                "strategy_type": strategy_type,
                "reasoning": ["JSON parse failed, returning HOLD as safety default"],
                "data_sources": [],
            }

        return result
