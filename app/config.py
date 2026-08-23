from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "RBAC Access Control System"
    app_version: str = "0.1.0"

    debug: bool = False

    database_url: str = "sqlite:///./rbac.db"

    secret_key: str = Field(
        min_length=32,
    )

    access_token_expire_minutes: int = Field(
        default=30,
        ge=5,
        le=120,
    )

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )


settings = Settings()
