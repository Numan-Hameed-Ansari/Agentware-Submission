from datetime import datetime, timezone, timedelta
from typing import List, Dict, Any
from sqlmodel import Session, select
from app.models import EmailRecord


class FollowUpManager:
    @staticmethod
    def get_pending_followups(session: Session) -> List[Dict[str, Any]]:
        """
        Identifies unanswered emails that require a response or have pending deadlines.
        """
        records = session.exec(
            select(EmailRecord).where(
                EmailRecord.requires_response == True,
                EmailRecord.is_read == False
            )
        ).all()

        followups = []
        for r in records:
            followups.append({
                "email_id": r.id,
                "sender": r.sender,
                "subject": r.subject,
                "action_requested": r.action_requested or "Awaiting response",
                "received_at": r.received_at.isoformat(),
                "category": r.category
            })
        return followups
