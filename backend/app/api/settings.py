import os
from typing import Optional, Dict, Any
from pydantic import BaseModel
from fastapi import APIRouter

from app.config import settings

router = APIRouter(prefix="/settings", tags=["Settings & API Keys"])


class KeysPayload(BaseModel):
    gemini_api_key: Optional[str] = None
    openai_api_key: Optional[str] = None
    google_client_id: Optional[str] = None
    google_client_secret: Optional[str] = None
    google_refresh_token: Optional[str] = None
    mock_mode: Optional[bool] = None
    llm_provider: Optional[str] = None


def _mask(value: Optional[str]) -> Optional[str]:
    """Return masked version of a key for safe display."""
    if not value:
        return None
    if len(value) <= 8:
        return "••••••••"
    return value[:4] + "•" * (len(value) - 8) + value[-4:]


@router.get("/keys", response_model=Dict[str, Any])
def get_current_keys():
    """Return the current key configuration (masked for security)."""
    return {
        "gemini_api_key": _mask(settings.GEMINI_API_KEY),
        "openai_api_key": _mask(settings.OPENAI_API_KEY),
        "google_client_id": _mask(settings.GOOGLE_CLIENT_ID),
        "google_client_secret": _mask(settings.GOOGLE_CLIENT_SECRET),
        "google_refresh_token": _mask(settings.GOOGLE_REFRESH_TOKEN),
        "mock_mode": settings.MOCK_MODE,
        "llm_provider": settings.LLM_PROVIDER,
        "gemini_connected": bool(settings.GEMINI_API_KEY),
        "openai_connected": bool(settings.OPENAI_API_KEY),
        "google_connected": bool(settings.GOOGLE_CLIENT_ID and settings.GOOGLE_CLIENT_SECRET),
    }


@router.post("/keys", response_model=Dict[str, Any])
def update_keys(payload: KeysPayload):
    """Update API keys in-memory and persist to .env file."""
    updated_fields = []

    if payload.gemini_api_key is not None:
        settings.GEMINI_API_KEY = payload.gemini_api_key or None
        os.environ["GEMINI_API_KEY"] = payload.gemini_api_key
        updated_fields.append("GEMINI_API_KEY")

    if payload.openai_api_key is not None:
        settings.OPENAI_API_KEY = payload.openai_api_key or None
        os.environ["OPENAI_API_KEY"] = payload.openai_api_key
        updated_fields.append("OPENAI_API_KEY")

    if payload.google_client_id is not None:
        settings.GOOGLE_CLIENT_ID = payload.google_client_id or None
        updated_fields.append("GOOGLE_CLIENT_ID")

    if payload.google_client_secret is not None:
        settings.GOOGLE_CLIENT_SECRET = payload.google_client_secret or None
        updated_fields.append("GOOGLE_CLIENT_SECRET")

    if payload.google_refresh_token is not None:
        settings.GOOGLE_REFRESH_TOKEN = payload.google_refresh_token or None
        updated_fields.append("GOOGLE_REFRESH_TOKEN")

    if payload.mock_mode is not None:
        settings.MOCK_MODE = payload.mock_mode
        updated_fields.append("MOCK_MODE")

    if payload.llm_provider is not None:
        settings.LLM_PROVIDER = payload.llm_provider
        updated_fields.append("LLM_PROVIDER")

    # Persist to .env file
    _persist_env(updated_fields)

    return {
        "status": "updated",
        "updated_fields": updated_fields,
        "current": get_current_keys(),
    }


def _persist_env(updated_fields: list):
    """Write updated values into .env file for persistence across restarts."""
    env_path = ".env"
    lines = {}

    # Read existing .env
    if os.path.exists(env_path):
        with open(env_path, "r") as f:
            for line in f:
                stripped = line.strip()
                if stripped and not stripped.startswith("#") and "=" in stripped:
                    key, _, val = stripped.partition("=")
                    lines[key.strip()] = val.strip()

    # Update with new values
    field_map = {
        "GEMINI_API_KEY": settings.GEMINI_API_KEY,
        "OPENAI_API_KEY": settings.OPENAI_API_KEY,
        "GOOGLE_CLIENT_ID": settings.GOOGLE_CLIENT_ID,
        "GOOGLE_CLIENT_SECRET": settings.GOOGLE_CLIENT_SECRET,
        "GOOGLE_REFRESH_TOKEN": settings.GOOGLE_REFRESH_TOKEN,
        "MOCK_MODE": str(settings.MOCK_MODE),
        "LLM_PROVIDER": settings.LLM_PROVIDER,
    }

    for field in updated_fields:
        value = field_map.get(field)
        if value is not None:
            lines[field] = value
        elif field in lines:
            del lines[field]

    # Write back
    with open(env_path, "w") as f:
        for key, val in lines.items():
            f.write(f"{key}={val}\n")
