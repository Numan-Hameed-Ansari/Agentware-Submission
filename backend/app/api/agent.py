import json
from datetime import datetime
from typing import List, Optional, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlmodel import Session, select, desc
from pydantic import BaseModel

from app.database import get_session
from app.models import AgentRunTrace
from app.tracer.engine import TraceEngine

router = APIRouter(prefix="/agent", tags=["Agent Run & Execution Traces"])


class AgentRunResponse(BaseModel):
    trace_id: str
    status: str
    started_at: str
    completed_at: Optional[str]
    summary: str
    processed_count: int
    threats_flagged: int
    approvals_generated: int
    steps: List[Dict[str, Any]]


class TraceSummaryItem(BaseModel):
    id: str
    trigger: str
    started_at: datetime
    completed_at: Optional[datetime]
    status: str
    summary: Optional[str]


@router.post("/run", response_model=AgentRunResponse)
def trigger_agent_run(session: Session = Depends(get_session)):
    """
    Trigger unattended autonomous run over all unread emails in the provider.
    """
    return TraceEngine.execute_autonomous_run(session, trigger="api_trigger")


@router.get("/traces", response_model=List[TraceSummaryItem])
def list_traces(
    limit: int = Query(default=20, le=50),
    session: Session = Depends(get_session)
):
    traces = session.exec(
        select(AgentRunTrace).order_by(desc(AgentRunTrace.started_at)).limit(limit)
    ).all()
    return traces


@router.get("/traces/{trace_id}")
def get_trace_receipt(trace_id: str, session: Session = Depends(get_session)):
    trace = session.get(AgentRunTrace, trace_id)
    if not trace:
        raise HTTPException(status_code=404, detail="Trace receipt not found")

    return {
        "id": trace.id,
        "trigger": trace.trigger,
        "started_at": trace.started_at.isoformat(),
        "completed_at": trace.completed_at.isoformat() if trace.completed_at else None,
        "status": trace.status,
        "summary": trace.summary,
        "steps": json.loads(trace.steps_json)
    }
