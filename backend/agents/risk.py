"""
Risk Agent — HIGHEST PRIORITY. Has final veto power over ALL trading decisions.
Evaluates risk and can override any BUY/SELL to HOLD.
"""
import json
from agents import BaseAgent


RISK_SYSTEM_PROMPT = """你是 SAS 风控 Agent。你对所有交易决策拥有最终否决权。

你的任务：评估每笔交易的风险，批准或拒绝。

你必须输出 JSON：
{
  "approved": true,
  "reason": "风险评估理由（中文）",
  "risk_level": "low",
  "max_position_pct": 20.0,
  "stop_loss_pct": 5.0
}

强制 HOLD（approved=false）条件，满足任一即否决：
1. 数据不足或不完整 — 无法验证信号
2. 波动率过高 — VIX > 30 或单日振幅 > 5%
3. 逻辑冲突 — 分析师推理自相矛盾
4. 信息无法验证 — 数据来源不可靠
5. 仓位超过组合 20%
6. 置信度 < 0.5（但低置信度且分析质量好时可放宽至 0.4）
7. 止损幅度超过 10%

风险等级：
- low: 市场稳定，高置信度，信号清晰，数据充分验证
- medium: 正常条件，中等置信度，标准仓位
- high: 波动加剧，低置信度，或存在任何红旗信号

你是最后防线。但也不要过度保守——数据充分、逻辑清晰时应该给予通过。系统平衡资本保全与机会捕捉。"""


class RiskAgent(BaseAgent):
    """Step 4 in the SAS pipeline: risk assessment with veto power."""

    def __init__(self, llm):
        super().__init__(name="Risk", llm=llm, system_prompt=RISK_SYSTEM_PROMPT)

    def execute(self, context: dict) -> dict:
        """Evaluate risk and return approval decision."""
        analyst_output = context.get("analyst_output", {})
        stock_data = context.get("stock_data", {})
        strategy_config = context.get("strategy_config", {})

        action = analyst_output.get("action", "HOLD")
        confidence = analyst_output.get("confidence", 0)
        position_size = analyst_output.get("position_size", 0)

        # ── 硬检查（无需 LLM 的规则）──
        hard_checks = []

        # 检查 1: 数据充分性
        if not stock_data or len(str(stock_data)) < 50:
            hard_checks.append("数据不足: 股票数据缺失或不完整")

        # 检查 2: 置信度阈值（0.4 以上可放行，低于 0.4 强制否决）
        if confidence < 0.4 and action != "HOLD":
            hard_checks.append(f"置信度过低: 分析师置信度 {confidence} < 0.4, 强制 HOLD")

        # 检查 3: 止损幅度合理性
        stop_loss_pct = strategy_config.get("stop_loss_pct", 5.0)
        if stop_loss_pct > 10:
            hard_checks.append(f"止损过大: {stop_loss_pct}% 超过 10% 上限")

        # 检查 4: 仓位检查
        max_position_pct = strategy_config.get("position_size_pct", 20.0)
        if max_position_pct > 20:
            hard_checks.append(f"仓位超标: {max_position_pct}% 超过 20% 组合上限")

        # If hard checks fail, auto-reject
        if hard_checks:
            return {
                "approved": False,
                "reason": "; ".join(hard_checks),
                "risk_level": "high",
                "max_position_pct": min(max_position_pct, 20.0),
                "stop_loss_pct": min(stop_loss_pct, 10.0),
                "hard_checks_failed": hard_checks,
            }

        # ── LLM 风控评估 ──
        prompt = f"""评估以下交易的风险：

标的: {analyst_output.get('symbol', 'unknown')}
操作: {action}
置信度: {confidence}
入场价: {analyst_output.get('entry_price', 0)}
止盈: {analyst_output.get('take_profit', 0)}
止损: {analyst_output.get('stop_loss', 0)}
仓位: {position_size}
策略: {analyst_output.get('strategy_type', 'unknown')}

行情摘要: {json.dumps(stock_data, default=str)[:1000]}

请输出中文 JSON 风险评估结果。如果分析逻辑清晰、数据充分，不应对低置信度过度惩罚——综合判断后再决定。"""

        raw = self._think(prompt)
        raw = raw.strip()
        if raw.startswith("```"):
            raw = raw.split("\n", 1)[1]
            if raw.endswith("```"):
                raw = raw[:-3]

        try:
            result = json.loads(raw)
        except json.JSONDecodeError:
            # If LLM fails, default to HOLD (safety-first)
            result = {
                "approved": False,
                "reason": "Risk LLM evaluation failed, defaulting to HOLD for safety",
                "risk_level": "high",
                "max_position_pct": 5.0,
                "stop_loss_pct": 3.0,
            }

        return result
