from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import init_db
from app.api.system import router as system_router
from app.api.approvals import router as approvals_router
from app.api.inbox_calendar import router as inbox_calendar_router
from app.api.digest import router as digest_router
from app.api.agent import router as agent_router
from app.api.chat import router as chat_router
from app.api.settings import router as settings_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Setup: Initialize Database Schema
    init_db()
    yield
    # Cleanup


app = FastAPI(
    title=settings.PROJECT_NAME,
    description="Autonomous AI Email & Calendar Agent (Agentware 2026)",
    version="0.1.0",
    lifespan=lifespan
)

# CORS setup for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount system routers
app.include_router(system_router, prefix=settings.API_V1_STR)
app.include_router(approvals_router, prefix=settings.API_V1_STR)
app.include_router(inbox_calendar_router, prefix=settings.API_V1_STR)
app.include_router(digest_router, prefix=settings.API_V1_STR)
app.include_router(agent_router, prefix=settings.API_V1_STR)
app.include_router(chat_router, prefix=settings.API_V1_STR)
app.include_router(settings_router, prefix=settings.API_V1_STR)


@app.get("/")
def root():
    return {
        "project": settings.PROJECT_NAME,
        "status": "online",
        "mock_mode": settings.MOCK_MODE,
        "docs_url": "/docs"
    }
