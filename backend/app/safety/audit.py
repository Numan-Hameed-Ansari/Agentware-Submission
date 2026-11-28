import json
from datetime import datetime, timezone
from typing import Optional, Dict, Any
from sqlmodel import Session
from app.models import AuditLogEntry


class AuditLogger:
    @staticmethod
    def log(
        session: Session,
        actor: str,
        action_type: str,
        status: str,
        target_id: Optional[str] = None,
        details: Optional[Dict[str, Any]] = None,
    ) -> AuditLogEntry:
        """
        Record an append-only audit event in the database.
        """
        entry = AuditLogEntry(
            timestamp=datetime.now(timezone.utc),
            actor=actor,
            action_type=action_type,
            target_id=target_id,
            status=status,
            details=json.dumps(details) if details else None
        )
        session.add(entry)
        session.commit()
        session.refresh(entry)
        return entry
