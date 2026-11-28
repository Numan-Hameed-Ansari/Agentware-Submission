from datetime import datetime, timezone
from typing import Optional, List
from sqlmodel import SQLModel, Field


def get_utc_now() -> datetime:
    return datetime.now(timezone.utc)


class EmailRecord(SQLModel, table=True):
    __tablename__ = "emails"

    id: str = Field(primary_key=True)
    thread_id: Optional[str] = Field(default=None, index=True)
    sender: str
    recipient: str
    subject: str
    body_text: str
    received_at: datetime = Field(default_factory=get_utc_now)
    
    # Triage Analysis
    is_read: bool = Field(default=False)
    category: str = Field(default="routine")  # urgent, important, routine, promotional
    requires_response: bool = Field(default=False)
    deadline: Optional[datetime] = Field(default=None)
    action_requested: Optional[str] = Field(default=None)
    sanitized_body: Optional[str] = Field(default=None)
    security_flag: Optional[str] = Field(default=None)  # None, or detected threat type


class CalendarEventRecord(SQLModel, table=True):
    __tablename__ = "calendar_events"

    id: str = Field(primary_key=True)
    title: str
    description: Optional[str] = Field(default=None)
    start_time: datetime = Field(index=True)
    end_time: datetime
    location: Optional[str] = Field(default=None)
    attendees: str = Field(default="")  # Comma-separated or JSON list string
    is_agent_created: bool = Field(default=False)
    source_email_id: Optional[str] = Field(default=None)


class ApprovalQueueItem(SQLModel, table=True):
    __tablename__ = "approval_queue"

    id: str = Field(primary_key=True)
    action_type: str = Field(index=True)  # send_email_reply, create_calendar_event, etc.
    risk_level: str = Field(default="medium")  # low, medium, high, critical
    payload_json: str  # JSON representation of action payload
    reason: str
    status: str = Field(default="pending", index=True)  # pending, approved, rejected, cancelled
    created_at: datetime = Field(default_factory=get_utc_now)
    decided_at: Optional[datetime] = Field(default=None)
    decision_notes: Optional[str] = Field(default=None)


class AuditLogEntry(SQLModel, table=True):
    __tablename__ = "audit_log"

    id: Optional[int] = Field(default=None, primary_key=True)
    timestamp: datetime = Field(default_factory=get_utc_now, index=True)
    actor: str  # agent, human_operator, safety_engine
    action_type: str
    target_id: Optional[str] = Field(default=None)
    status: str  # success, blocked, rejected, failed
    details: Optional[str] = Field(default=None)


class AgentRunTrace(SQLModel, table=True):
    __tablename__ = "agent_runs"

    id: str = Field(primary_key=True)
    trigger: str  # periodic_triage, manual_run, email_received
    started_at: datetime = Field(default_factory=get_utc_now)
    completed_at: Optional[datetime] = Field(default=None)
    status: str = Field(default="running")  # running, completed, aborted, failed
    steps_json: str = Field(default="[]")
    summary: Optional[str] = Field(default=None)
