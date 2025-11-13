"""Application configuration and environment settings."""
from functools import lru_cache
from pydantic import Field
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    """Environment-backed settings."""

    project_name: str = Field("Break The Glass API", env="PROJECT_NAME")
    opensearch_host: str = Field("http://opensearch:9200", env="OPENSEARCH_HOST")
    opensearch_username: str | None = Field(None, env="OPENSEARCH_USERNAME")
    opensearch_password: str | None = Field(None, env="OPENSEARCH_PASSWORD")
    opensearch_index: str = Field("break_glass_requests", env="OPENSEARCH_INDEX")
    cors_origins: str = Field("*", env="CORS_ORIGINS")

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


@lru_cache
def get_settings() -> Settings:
    """Return cached settings instance."""
    return Settings()
