"""Application configuration using pydantic-settings."""

from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    """App settings loaded from environment variables."""

    # Server
    app_name: str = "CV Builder API"
    debug: bool = True
    cors_origins: list[str] = ["http://localhost:3000", "http://localhost:5173"]

    # Database (SQLite for local dev, PostgreSQL for production)
    database_url: str = "sqlite+aiosqlite:///./cvbuilder.db"

    # LLM API (OpenAI-compatible)
    llm_api_key: str = ""
    llm_api_base: str = "https://api.openai.com/v1"
    llm_model: str = "gpt-5.4-mini"

    # Agent system
    max_agent_iterations: int = 5
    agent_temperature: float = 0.7
    agent_max_tokens: int = 4096

    model_config = {"env_file": ".env", "env_prefix": "CV_"}


@lru_cache
def get_settings() -> Settings:
    return Settings()
