import re
from datetime import datetime, timezone
from typing import Dict, Any, Optional
from app.agent.state import EmailAgentState, TraceStep
from app.safety.engine import SafetyEngine, ActionType
from app.database import engine
from sqlmodel import Session


def draft_reply_node(state: EmailAgentState) -> Dict[str, Any]:
    """
    Step 3: Generate context-aware response based on thread intent and triage findings.
    """
    triage = state.get("triage", {})
    if not triage.get("requires_response", False):
        return {"proposed_reply": None}

    sender = state.get("sender", "there")
    sender_name = sender.split("@")[0].capitalize()
    if "." in sender_name:
        sender_name = sender_name.split(".")[0].capitalize()

    subject = state.get("subject", "")
    body = state.get("body_text", "")

    # Contextual draft templates
    if triage.get("is_scheduling_request", False):
        draft = (
            f"Hi {sender_name},\n\n"
            "Thank you for reaching out. I have reviewed our schedule and have identified availability "
            "for the requested sync. I have queued a calendar invitation and will confirm details shortly.\n\n"
            "Best regards,\nMAINALYZER Assistant"
        )
    elif "contract" in body.lower() or "deadline" in body.lower():
        draft = (
            f"Hi {sender_name},\n\n"
            "Thank you for the update regarding the deadline. I have acknowledged the timeline and "
            "queued the necessary review actions to ensure timely completion.\n\n"
            "Best regards,\nMAINALYZER Assistant"
        )
    else:
        draft = (
            f"Hi {sender_name},\n\n"
            f"Thank you for your message regarding '{subject}'. I have received your request and "
            "am looking into this. I will get back to you with an update soon.\n\n"
            "Best regards,\nMAINALYZER Assistant"
        )

    step: TraceStep = {
        "step_name": "draft_reply",
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "status": "completed",
        "details": {"recipient": sender, "draft_preview": draft[:80] + "..."}
    }

    trace_steps = list(state.get("trace_steps", []))
    trace_steps.append(step)

    return {
        "proposed_reply": draft,
        "trace_steps": trace_steps
    }


def route_safety_node(state: EmailAgentState) -> Dict[str, Any]:
    """
    Step 4: Route proposed actions through deterministic SafetyEngine.
    If an external reply is proposed, it is placed in the Human Approval Queue.
    """
    proposed_reply = state.get("proposed_reply")
    if not proposed_reply:
        return {
            "action_status": "no_action_needed",
            "approval_queue_id": None
        }

    recipient = state.get("sender", "")
    subject = f"Re: {state.get('subject', '')}"
    payload = {
        "email_id": state.get("email_id"),
        "thread_id": state.get("thread_id"),
        "recipient": recipient,
        "subject": subject,
        "proposed_body": proposed_reply
    }

    # Ensure DB tables exist if engine is used
    from app.database import init_db
    init_db()

    with Session(engine) as session:
        allowed, msg, item = SafetyEngine.evaluate_and_route(
            session=session,
            actor="agent_reply_pipeline",
            action_type=ActionType.SEND_EMAIL_REPLY.value,
            payload=payload,
            reason=f"Context reply to {recipient} requires human review before dispatch."
        )
        queue_id = item.id if item else None

    action_status = "executed" if allowed else "queued_for_approval"

    step: TraceStep = {
        "step_name": "safety_routing",
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "status": action_status,
        "details": {
            "allowed_immediately": allowed,
            "message": msg,
            "approval_queue_id": queue_id
        }
    }

    trace_steps = list(state.get("trace_steps", []))
    trace_steps.append(step)

    return {
        "action_status": action_status,
        "approval_queue_id": queue_id,
        "trace_steps": trace_steps
    }
