from fastapi import APIRouter, Depends
from sqlmodel import Session, select, func
from pydantic import BaseModel

from app.config import settings
from app.database import get_session
from app.models import ApprovalQueueItem

router = APIRouter(prefix="/system", tags=["System & Safety"])


class SystemStatusResponse(BaseModel):
    project: str
    status: str
    version: str
    mock_mode: bool
    kill_switch_active: bool
    pending_approvals_count: int


class KillSwitchRequest(BaseModel):
    active: bool
    reason: str


@router.get("/status", response_model=SystemStatusResponse)
def get_system_status(session: Session = Depends(get_session)):
    pending_count = session.exec(
        select(func.count()).select_from(ApprovalQueueItem).where(ApprovalQueueItem.status == "pending")
    ).one()

    return SystemStatusResponse(
        project=settings.PROJECT_NAME,
        status="healthy",
        version="0.1.0",
        mock_mode=settings.MOCK_MODE,
        kill_switch_active=settings.KILL_SWITCH_ACTIVE,
        pending_approvals_count=pending_count or 0
    )


@router.post("/kill-switch")
def toggle_kill_switch(payload: KillSwitchRequest):
    settings.KILL_SWITCH_ACTIVE = payload.active
    return {
        "kill_switch_active": settings.KILL_SWITCH_ACTIVE,
        "reason": payload.reason
    }
