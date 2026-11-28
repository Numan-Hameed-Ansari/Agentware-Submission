import json
from datetime import datetime, timezone
from typing import Dict, Any, List
from sqlmodel import Session, select

from app.agent.graph import triage_agent
from app.agent.state import EmailAgentState
from app.providers.base import EmailMessage
from app.models import EmailRecord, AgentRunTrace


class AgentService:
    @staticmethod
    def process_email(session: Session, email: EmailMessage) -> Dict[str, Any]:
        """
        Runs an email through the LangGraph triage pipeline, records execution trace,
        and synchronizes with database records.
        """
        initial_state: EmailAgentState = {
            "email_id": email.id,
            "thread_id": email.thread_id,
            "sender": email.sender,
            "recipient": email.recipient,
            "subject": email.subject,
            "body_text": email.body_text,
            "received_at": email.received_at.isoformat(),
            "trace_steps": []
        }

        # Execute LangGraph Pipeline
        final_state = triage_agent.invoke(initial_state)

        triage_info = final_state.get("triage", {})

        # Upsert into EmailRecord table
        record = session.get(EmailRecord, email.id)
        if not record:
            record = EmailRecord(
                id=email.id,
                thread_id=email.thread_id,
                sender=email.sender,
                recipient=email.recipient,
                subject=email.subject,
                body_text=email.body_text,
                received_at=email.received_at
            )

        record.category = triage_info.get("category", "routine")
        record.requires_response = triage_info.get("requires_response", False)
        record.action_requested = triage_info.get("action_requested")
        record.sanitized_body = final_state.get("sanitized_text")
        record.security_flag = final_state.get("security_flag")
        
        session.add(record)
        session.commit()
        session.refresh(record)

        return final_state
