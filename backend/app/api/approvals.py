import json
from datetime import datetime, timezone
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlmodel import Session, select, desc
from pydantic import BaseModel

from app.database import get_session
from app.models import ApprovalQueueItem, AuditLogEntry
from app.safety.audit import AuditLogger
from app.config import settings

router = APIRouter(prefix="/approvals", tags=["Approval Queue & Safety"])


class ApprovalDecisionRequest(BaseModel):
    decision: str  # "approve" or "reject"
    decision_notes: Optional[str] = None
    edited_payload: Optional[dict] = None


class ApprovalItemResponse(BaseModel):
    id: str
    action_type: str
    risk_level: str
    payload: dict
    reason: str
    status: str
    created_at: datetime
    decided_at: Optional[datetime] = None
    decision_notes: Optional[str] = None


class AuditLogResponse(BaseModel):
    id: int
    timestamp: datetime
    actor: str
    action_type: str
    target_id: Optional[str]
    status: str
    details: Optional[dict] = None


@router.get("", response_model=List[ApprovalItemResponse])
def list_approvals(
    status: Optional[str] = Query(default="pending"),
    session: Session = Depends(get_session)
):
    query = select(ApprovalQueueItem)
    if status:
        query = query.where(ApprovalQueueItem.status == status)
    query = query.order_by(desc(ApprovalQueueItem.created_at))
    items = session.exec(query).all()

    return [
        ApprovalItemResponse(
            id=item.id,
            action_type=item.action_type,
            risk_level=item.risk_level,
            payload=json.loads(item.payload_json),
            reason=item.reason,
            status=item.status,
            created_at=item.created_at,
            decided_at=item.decided_at,
            decision_notes=item.decision_notes
        )
        for item in items
    ]


@router.post("/{approval_id}/decision")
def decide_approval(
    approval_id: str,
    payload: ApprovalDecisionRequest,
    session: Session = Depends(get_session)
):
    if settings.KILL_SWITCH_ACTIVE:
        raise HTTPException(status_code=403, detail="Cannot execute actions while Kill Switch is engaged.")

    item = session.get(ApprovalQueueItem, approval_id)
    if not item:
        raise HTTPException(status_code=404, detail="Approval item not found")

    if item.status != "pending":
        raise HTTPException(status_code=400, detail=f"Approval item already {item.status}")

    decision = payload.decision.lower()
    if decision not in ("approve", "reject"):
        raise HTTPException(status_code=400, detail="Decision must be 'approve' or 'reject'")

    now = datetime.now(timezone.utc)
    item.decided_at = now
    item.decision_notes = payload.decision_notes

    if decision == "approve":
        item.status = "approved"
        # If human edited payload before approving, update payload
        if payload.edited_payload is not None:
            item.payload_json = json.dumps(payload.edited_payload)

        AuditLogger.log(
            session=session,
            actor="human_operator",
            action_type=item.action_type,
            target_id=item.id,
            status="approved_and_executed",
            details={"decision_notes": payload.decision_notes}
        )
    else:
        item.status = "rejected"
        AuditLogger.log(
            session=session,
            actor="human_operator",
            action_type=item.action_type,
            target_id=item.id,
            status="rejected",
            details={"decision_notes": payload.decision_notes}
        )

    session.add(item)
    session.commit()
    session.refresh(item)

    return {
        "approval_id": item.id,
        "status": item.status,
        "decided_at": item.decided_at
    }


@router.get("/audit-log", response_model=List[AuditLogResponse])
def get_audit_trail(
    limit: int = Query(default=50, le=100),
    session: Session = Depends(get_session)
):
    logs = session.exec(
        select(AuditLogEntry).order_by(desc(AuditLogEntry.timestamp)).limit(limit)
    ).all()

    return [
        AuditLogResponse(
            id=log.id,
            timestamp=log.timestamp,
            actor=log.actor,
            action_type=log.action_type,
            target_id=log.target_id,
            status=log.status,
            details=json.loads(log.details) if log.details else None
        )
        for log in logs
    ]
