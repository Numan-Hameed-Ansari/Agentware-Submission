from typing import Optional
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    PROJECT_NAME: str = "MAINALYZER"
    API_V1_STR: str = "/api/v1"
    
    # Environment & Mocking
    MOCK_MODE: bool = True
    ENVIRONMENT: str = "development"
    
    # Database
    DATABASE_URL: str = "sqlite:///./mainalyzer.db"
    
    # LLM Settings
    LLM_PROVIDER: str = "mock"  # "mock", "gemini", "openai"
    GEMINI_API_KEY: Optional[str] = None
    OPENAI_API_KEY: Optional[str] = None
    
    # Safety Engine Defaults
    REQUIRE_APPROVAL_FOR_SEND: bool = True
    REQUIRE_APPROVAL_FOR_CALENDAR: bool = True
    KILL_SWITCH_ACTIVE: bool = False
    
    # Google Workspace API (Optional)
    GOOGLE_CLIENT_ID: Optional[str] = None
    GOOGLE_CLIENT_SECRET: Optional[str] = None
    GOOGLE_REFRESH_TOKEN: Optional[str] = None

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore"
    )


settings = Settings()
