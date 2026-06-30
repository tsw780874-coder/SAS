"""
Base Agent — All agents inherit from this.
Each agent is independently testable and stateless.

Uses raw OpenAI-compatible HTTP API to avoid LangChain response parsing issues
with certain API providers (DeepSeek, Qwen MAAS, Groq).
"""
from abc import ABC, abstractmethod
from typing import Optional
from langchain_openai import ChatOpenAI
from langchain_core.messages import SystemMessage, HumanMessage
from schemas.agent import AgentStep
import time
import uuid
import json
import httpx


class BaseAgent(ABC):
    """Abstract base for all SAS agents."""

    def __init__(self, name: str, llm: ChatOpenAI, system_prompt: str):
        self.name = name
        self.llm = llm
        self.system_prompt = system_prompt

        # Extract config from ChatOpenAI for raw API fallback
        self._api_key: str = getattr(llm, 'openai_api_key', None) or ''
        self._api_base: str = getattr(llm, 'openai_api_base', None) or ''
        self._model_name: str = getattr(llm, 'model_name', '') or ''
        self._temperature: float = getattr(llm, 'temperature', 0.1)
        self._max_tokens: int = getattr(llm, 'max_tokens', 4096)

    @abstractmethod
    def execute(self, context: dict) -> dict:
        """
        Execute agent logic.
        Must return a structured dict (not free-text).
        """
        ...

    def _think(self, user_message: str, **kwargs) -> str:
        """Send a prompt to the LLM and get the response text.

        Tries LangChain ChatOpenAI first, falls back to raw HTTP API call
        to handle providers with non-standard response formats.
        """
        messages = [
            SystemMessage(content=self.system_prompt),
            HumanMessage(content=user_message),
        ]

        # ── Attempt 1: LangChain ChatOpenAI ──
        try:
            response = self.llm.invoke(messages, **kwargs)
            if hasattr(response, "content") and response.content:
                return response.content.strip()
            if isinstance(response, dict):
                choices = response.get("choices", [])
                if choices and len(choices) > 0:
                    msg = choices[0].get("message", {})
                    return (msg.get("content") or msg.get("text") or "").strip()
                text = response.get("text") or response.get("content")
                if text:
                    return str(text).strip()
            return str(response).strip()
        except Exception as e:
            err_msg = str(e)
            # If it's a response parsing error (choices null), try raw HTTP
            if "choices" not in err_msg and "null" not in err_msg:
                raise

        # ── Attempt 2: Raw HTTP API call ──
        return self._think_raw(messages)

    def _think_raw(self, messages) -> str:
        """Raw HTTP call to OpenAI-compatible API, bypassing LangChain parsing."""
        api_base = self._api_base.rstrip('/')
        url = f"{api_base}/chat/completions"

        # Build payload
        msgs = []
        for m in messages:
            role = "system" if isinstance(m, SystemMessage) else "user"
            msgs.append({"role": role, "content": m.content})

        payload = {
            "model": self._model_name,
            "messages": msgs,
            "temperature": self._temperature,
            "max_tokens": self._max_tokens,
        }

        headers = {
            "Content-Type": "application/json",
            "Authorization": f"Bearer {self._api_key}",
        }

        try:
            resp = httpx.post(url, json=payload, headers=headers, timeout=120.0)
            resp.raise_for_status()
            data = resp.json()

            # Extract content from various response formats
            choices = data.get("choices", [])
            if choices and len(choices) > 0:
                msg = choices[0].get("message", {}) or choices[0]
                content = msg.get("content") or msg.get("text") or ""
                if content:
                    return content.strip()

            # Fallback: top-level text field
            text = data.get("text") or data.get("content") or ""
            if text:
                return str(text).strip()

            raise RuntimeError(
                f"LLM API ({self.name}) returned no content. "
                f"Response keys: {list(data.keys())[:8]}. "
                f"URL: {url}, Model: {self._model_name}"
            )
        except httpx.HTTPStatusError as e:
            raise RuntimeError(
                f"LLM API ({self.name}) HTTP {e.response.status_code}: "
                f"{e.response.text[:300]}. URL: {url}"
            )
        except Exception as e:
            if isinstance(e, RuntimeError):
                raise
            raise RuntimeError(
                f"LLM API ({self.name}) request failed: {str(e)[:200]}. URL: {url}"
            )

    def _make_step(
        self, action: str, status: str = "ok", detail: Optional[str] = None
    ) -> AgentStep:
        return AgentStep(agent=self.name, action=action, status=status, detail=detail)  # type: ignore[arg-type]

    def _run_with_timing(self, context: dict) -> tuple[dict, float]:
        """Execute and measure latency."""
        start = time.perf_counter()
        result = self.execute(context)
        elapsed_ms = (time.perf_counter() - start) * 1000
        return result, elapsed_ms

    def _trace_id(self) -> str:
        return f"trace_{uuid.uuid4().hex[:8]}"
