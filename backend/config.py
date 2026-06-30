"""
SAS Backend Configuration
Loads from .env with pydantic-settings for type-safe config.
"""
from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    # ── Application ──
    app_name: str = "SAS"
    app_version: str = "2.0"
    debug: bool = True
    log_level: str = "INFO"

    # ── DeepSeek ──
    deepseek_api_key: str = ""
    deepseek_base_url: str = "https://api.deepseek.com"

    # ── Groq ──
    groq_api_key: str = ""
    groq_base_url: str = "https://api.groq.com"

    # ── Qwen (阿里云百炼) ──
    qwen_api_key: str = ""
    qwen_api_host: str = ""

    # ── Database ──
    database_url: str = "sqlite:///./sas.db"

    # ── Redis ──
    redis_url: str = "redis://localhost:6379"

    # ── Security ──
    secret_key: str = "change-me-in-production"
    jwt_algorithm: str = "HS256"
    jwt_expire_minutes: int = 1440

    model_config = {"env_file": ".env", "env_file_encoding": "utf-8"}


@lru_cache()
def get_settings() -> Settings:
    return Settings()
