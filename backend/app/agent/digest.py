from datetime import datetime, timezone, timedelta
from typing import Dict, Any, List
from sqlmodel import Session, select, func
from pydantic import BaseModel

from app.models import EmailRecord, ApprovalQueueItem, AuditLogEntry
from app.providers.factory import get_calendar_provider
from app.agent.followup import FollowUpManager


class DigestResponse(BaseModel):
    generated_at: str
    summary: str
    urgent_items_count: int
    pending_approvals_count: int
    upcoming_meetings_count: int
    unanswered_followups_count: int
    upcoming_meetings: List[Dict[str, Any]]
    pending_followups: List[Dict[str, Any]]
    recent_agent_actions: List[Dict[str, Any]]


class DailyDigestService:
    @staticmethod
    def generate_digest(session: Session) -> DigestResponse:
        now = datetime.now(timezone.utc)
        
        # 1. Upcoming Calendar Meetings (next 24 hours)
        cal = get_calendar_provider()
        tomorrow = now + timedelta(days=1)
        events = cal.list_events(now, tomorrow)
        
        meetings_data = [
            {
                "id": ev.id,
                "title": ev.title,
                "start_time": ev.start_time.isoformat(),
                "end_time": ev.end_time.isoformat(),
                "attendees": ev.attendees
            }
            for ev in events
        ]

        # 2. Pending Follow-ups & Unanswered Threads
        followups = FollowUpManager.get_pending_followups(session)

        # 3. Pending Approvals
        pending_approvals = session.exec(
            select(ApprovalQueueItem).where(ApprovalQueueItem.status == "pending")
        ).all()

        # 4. Recent Agent Actions (Audit Trail)
        recent_logs = session.exec(
            select(AuditLogEntry).order_by(AuditLogEntry.timestamp.desc()).limit(5)
        ).all()
        actions_data = [
            {
                "action_type": l.action_type,
                "status": l.status,
                "timestamp": l.timestamp.isoformat()
            }
            for l in recent_logs
        ]

        urgent_count = len([f for f in followups if f.get("category") == "urgent"])

        summary = (
            f"Good morning! You have {len(events)} upcoming meetings, {len(followups)} unanswered threads "
            f"({urgent_count} urgent), and {len(pending_approvals)} agent actions awaiting your confirmation."
        )

        return DigestResponse(
            generated_at=now.isoformat(),
            summary=summary,
            urgent_items_count=urgent_count,
            pending_approvals_count=len(pending_approvals),
            upcoming_meetings_count=len(events),
            unanswered_followups_count=len(followups),
            upcoming_meetings=meetings_data,
            pending_followups=followups,
            recent_agent_actions=actions_data
        )
