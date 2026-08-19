from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "RBAC Access Control System"
    app_version: str = "0.1.0"
    debug: bool = True
    database_url: str = "sqlite:///./rbac.db"
    secret_key: str = "CHANGE_THIS_IN_ENV"
    access_token_expire_minutes: int = 30

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )


settings = Settings()
