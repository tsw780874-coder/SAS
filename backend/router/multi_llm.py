"""
Multi-LLM Router — Routes tasks to optimal model based on complexity and task type.

Model mapping:
  deepseek-v4-pro  → Core decisions, Planner, Risk (highest capability)
  deepseek-v4-flash → Fast classification, lightweight tasks
  qwen3.7-max       → Deep financial analysis, earnings, RAG reasoning
  qwen3.7-plus      → Medium complexity, news integration
  groq              → Ultra-low latency real-time responses
"""
from enum import Enum
from typing import Optional
from dataclasses import dataclass
from langchain_openai import ChatOpenAI
from config import get_settings


class ModelProvider(str, Enum):
    DEEPSEEK_PRO = "deepseek-v4-pro"
    DEEPSEEK_FLASH = "deepseek-v4-flash"
    QWEN_MAX = "qwen3.7-max"
    QWEN_PLUS = "qwen3.7-plus"
    GROQ = "groq"


@dataclass
class ModelConfig:
    provider: ModelProvider
    model_name: str
    api_key: str
    base_url: str
    temperature: float = 0.1
    max_tokens: int = 4096


class ModelRouter:
    """
    Routes tasks to the appropriate LLM based on:
    - Task complexity (planning vs. simple classification)
    - Content type (earnings/text → Qwen, latency-sensitive → Groq)
    - Agent role (Planner/Risk → DeepSeek Pro, Analyst → Qwen Max)
    """

    def __init__(self):
        self.settings = get_settings()
        self._configs: dict[ModelProvider, ModelConfig] = self._build_configs()
        self._clients: dict[ModelProvider, ChatOpenAI] = {}

    def _build_configs(self) -> dict[ModelProvider, ModelConfig]:
        return {
            ModelProvider.DEEPSEEK_PRO: ModelConfig(
                provider=ModelProvider.DEEPSEEK_PRO,
                model_name="deepseek-chat",
                api_key=self.settings.deepseek_api_key,
                base_url=self.settings.deepseek_base_url.rstrip("/") + "/v1",
                temperature=0.1,
                max_tokens=4096,
            ),
            ModelProvider.DEEPSEEK_FLASH: ModelConfig(
                provider=ModelProvider.DEEPSEEK_FLASH,
                model_name="deepseek-chat",
                api_key=self.settings.deepseek_api_key,
                base_url=self.settings.deepseek_base_url.rstrip("/") + "/v1",
                temperature=0.3,
                max_tokens=2048,
            ),
            ModelProvider.QWEN_MAX: ModelConfig(
                provider=ModelProvider.QWEN_MAX,
                model_name="qwen-plus",  # qwen-max not available on this MAAS; qwen-plus works
                api_key=self.settings.qwen_api_key,
                base_url=f"https://{self.settings.qwen_api_host}/compatible-mode/v1"
                if self.settings.qwen_api_host
                else "https://dashscope.aliyuncs.com/compatible-mode/v1",
                temperature=0.1,
                max_tokens=8192,
            ),
            ModelProvider.QWEN_PLUS: ModelConfig(
                provider=ModelProvider.QWEN_PLUS,
                model_name="qwen-plus",
                api_key=self.settings.qwen_api_key,
                base_url=f"https://{self.settings.qwen_api_host}/compatible-mode/v1"
                if self.settings.qwen_api_host
                else "https://dashscope.aliyuncs.com/compatible-mode/v1",
                temperature=0.3,
                max_tokens=4096,
            ),
            ModelProvider.GROQ: ModelConfig(
                provider=ModelProvider.GROQ,
                model_name="llama-3.3-70b-versatile",
                api_key=self.settings.groq_api_key,
                base_url=self.settings.groq_base_url.rstrip("/") + "/openai/v1",
                temperature=0.2,
                max_tokens=2048,
            ),
        }

    def get_client(self, provider: ModelProvider) -> ChatOpenAI:
        """Get or create a cached LLM client."""
        if provider not in self._clients:
            cfg = self._configs[provider]
            self._clients[provider] = ChatOpenAI(
                model=cfg.model_name,
                api_key=cfg.api_key,
                base_url=cfg.base_url,
                temperature=cfg.temperature,
                max_tokens=cfg.max_tokens,
            )
        return self._clients[provider]

    def route_for_planner(self) -> ChatOpenAI:
        """Planner needs highest reasoning capability."""
        return self.get_client(ModelProvider.DEEPSEEK_PRO)

    def route_for_analyst(self, content_type: str = "general") -> ChatOpenAI:
        """Analyst: Qwen Max for deep analysis, Qwen Plus for medium."""
        if content_type in ("earnings", "rag", "long_text", "financial_report"):
            return self.get_client(ModelProvider.QWEN_MAX)
        return self.get_client(ModelProvider.QWEN_PLUS)

    def route_for_risk(self) -> ChatOpenAI:
        """Risk assessment: DeepSeek Pro (highest priority, needs precision)."""
        return self.get_client(ModelProvider.DEEPSEEK_PRO)

    def route_for_fast(self) -> ChatOpenAI:
        """Fast classification / lightweight tasks: Groq or DeepSeek Flash."""
        try:
            return self.get_client(ModelProvider.GROQ)
        except Exception:
            return self.get_client(ModelProvider.DEEPSEEK_FLASH)

    def route_by_task(self, task: str) -> ChatOpenAI:
        """Intelligent routing based on task description."""
        task_lower = task.lower()
        if any(kw in task_lower for kw in ["risk", "stop", "position", "veto", "approve"]):
            return self.route_for_risk()
        if any(kw in task_lower for kw in ["plan", "decompose", "route", "dispatch"]):
            return self.route_for_planner()
        if any(kw in task_lower for kw in ["earnings", "report", "10-k", "10-q", "rag", "research"]):
            return self.route_for_analyst("earnings")
        if any(kw in task_lower for kw in ["news", "sentiment", "classify", "scan"]):
            return self.route_for_fast()
        return self.route_for_analyst()
