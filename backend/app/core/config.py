from functools import lru_cache
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

ENV_FILE = Path(__file__).resolve().parents[3] / ".env"
DEFAULT_SECRET = "dev-only-secret-do-not-use-in-production"


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=ENV_FILE, extra="ignore")

    environment: str = "development"
    database_url: str = "postgresql://docpilot:docpilot@127.0.0.1:5432/docpilot"
    redis_url: str = "redis://127.0.0.1:6379/0"
    qdrant_url: str = "http://127.0.0.1:6333"
    qdrant_api_key: str = ""
    google_api_key: str = ""
    jwt_secret: str = DEFAULT_SECRET
    signup_code: str = ""
    chat_model: str = "gemini-3.1-flash-lite"
    embedding_model: str = "gemini-embedding-001"
    max_upload_mb: int = 10
    max_pages: int = 100
    run_worker: bool = True

    @property
    def is_production(self) -> bool:
        return self.environment == "production"


@lru_cache
def get_settings() -> Settings:
    settings = Settings()
    if settings.is_production and (
        len(settings.jwt_secret) < 32 or settings.jwt_secret == DEFAULT_SECRET or not settings.signup_code
    ):
        raise RuntimeError("Set a strong JWT_SECRET and a SIGNUP_CODE in production")
    return settings
