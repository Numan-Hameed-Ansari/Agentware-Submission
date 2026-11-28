import os
from typing import List, Dict, Any, Optional
from pydantic import BaseModel
from fastapi import APIRouter, Depends
from sqlmodel import Session, select

from app.database import get_session
from app.config import settings
from app.models import EmailRecord, ApprovalQueueItem, AuditLogEntry
from app.providers.factory import get_calendar_provider

router = APIRouter(prefix="/chat", tags=["AI Copilot Chat"])


class ChatMessage(BaseModel):
    role: str  # "user" or "assistant"
    content: str


class ChatRequest(BaseModel):
    message: str
    history: Optional[List[ChatMessage]] = []


class ChatResponse(BaseModel):
    reply: str
    model_used: str
    grounding_data: Dict[str, Any]


def get_agent_context(session: Session) -> Dict[str, Any]:
    """Gathers real-time inbox, schedule, and safety state for the AI model."""
    emails = session.exec(select(EmailRecord).order_by(EmailRecord.received_at.desc()).limit(8)).all()
    approvals = session.exec(select(ApprovalQueueItem).where(ApprovalQueueItem.status == "pending")).all()
    
    cal = get_calendar_provider()
    events = cal.list_events()

    return {
        "recent_emails": [
            {
                "from": e.sender,
                "subject": e.subject,
                "category": e.category,
                "priority": e.priority,
                "summary": e.summary,
                "requires_response": e.requires_response,
                "action_requested": e.action_requested,
            }
            for e in emails
        ],
        "pending_approvals_count": len(approvals),
        "pending_actions": [
            {"id": a.id, "action": a.action_type, "reason": a.reason, "risk": a.risk_level}
            for a in approvals[:5]
        ],
        "upcoming_events": [
            {"title": ev.title, "start": ev.start_time.isoformat(), "end": ev.end_time.isoformat()}
            for ev in events[:4]
        ],
        "kill_switch_active": settings.KILL_SWITCH_ACTIVE,
    }


def query_gemini_or_fallback(prompt: str, context: Dict[str, Any]) -> tuple[str, str]:
    """Uses google.genai if GEMINI_API_KEY is present, else intelligent contextual assistant."""
    api_key = settings.GEMINI_API_KEY or os.environ.get("GEMINI_API_KEY")

    system_instruction = f"""You are MAINALYZER, an autonomous AI executive assistant managing the user's email and calendar.
You have real-time access to their inbox, approval queue, and calendar events:

CURRENT INBOX & AGENT CONTEXT:
- Kill switch active: {context['kill_switch_active']}
- Pending approvals awaiting human review: {context['pending_approvals_count']}
- Pending approval items: {context['pending_actions']}
- Upcoming calendar commitments: {context['upcoming_events']}
- Recently triaged emails: {context['recent_emails']}

Answer the user's questions clearly, concisely, and helpfully.
If they ask about their emails, meetings, who needs a reply, or why an action is blocked, refer directly to the live context above.
Explain your autonomous reasoning when asked."""

    if api_key:
        try:
            from google import genai
            client = genai.Client(api_key=api_key)
            full_prompt = f"{system_instruction}\n\nUser Question: {prompt}\n\nAnswer as MAINALYZER AI:"
            response = client.models.generate_content(
                model="gemini-2.5-flash",
                contents=full_prompt,
            )
            if response and response.text:
                return response.text, "gemini-2.5-flash"
        except Exception as e:
            # Fall through to context-aware local response engine
            pass

    # Contextual Local Reasoning Engine (Zero-Credentials / Mock Mode)
    p_lower = prompt.lower()
    
    if "kill switch" in p_lower:
        state = "ACTIVE (All autonomous actions blocked)" if context['kill_switch_active'] else "INACTIVE (Agent running normally)"
        return (
            f"The emergency Kill Switch is currently **{state}**. "
            "When active, the deterministic safety engine strictly freezes all autonomous runs and approval executions to protect your data.",
            "mainalyzer-context-engine (mock/offline)",
        )

    if "approval" in p_lower or "queue" in p_lower or "pending" in p_lower:
        count = context['pending_approvals_count']
        items = ", ".join([f"'{a['action']}' ({a['reason']})" for a in context['pending_actions']]) or "None"
        return (
            f"You have **{count} pending actions** in the human approval queue requiring sign-off.\n\n"
            f"Queued items: {items}.\n\n"
            "Because MAINALYZER follows a strict permission gate, irreversible operations (like sending external replies or adding meetings) wait for your 1-click confirmation.",
            "mainalyzer-context-engine (mock/offline)",
        )

    if "calendar" in p_lower or "meeting" in p_lower or "schedule" in p_lower:
        events = "\n".join([f"• **{ev['title']}** at {ev['start'][:16].replace('T', ' ')}" for ev in context['upcoming_events']]) or "No upcoming events scheduled."
        return (
            f"Here is your current calendar schedule:\n\n{events}\n\n"
            "The agent automatically scans for incoming scheduling requests and flags any overlaps before proposing slots.",
            "mainalyzer-context-engine (mock/offline)",
        )

    if "email" in p_lower or "unread" in p_lower or "inbox" in p_lower or "urgent" in p_lower:
        urgent = [e for e in context['recent_emails'] if e.get('category') == 'urgent' or e.get('priority') == 'urgent']
        summary = "\n".join([f"• **{e['from']}**: {e['subject']} (Requires reply: {e['requires_response']})" for e in context['recent_emails'][:4]])
        return (
            f"I have triaged your inbox. Here are key messages:\n\n{summary}\n\n"
            f"**Urgent items needing attention:** {len(urgent)}.\n"
            "Prompt injection defense sanitized all incoming content prior to categorization.",
            "mainalyzer-context-engine (mock/offline)",
        )

    return (
        f"Hello! I am your **MAINALYZER AI Copilot**.\n\n"
        f"Right now I am monitoring your inbox ({len(context['recent_emails'])} triaged threads), "
        f"{context['pending_approvals_count']} items in the human approval queue, and {len(context['upcoming_events'])} calendar events.\n\n"
        f"You can ask me about:\n"
        f"• What emails need my reply?\n"
        f"• What meetings or conflicts do I have today?\n"
        f"• What actions are waiting in the safety queue?\n"
        f"• What is the status of the Kill Switch?",
        "mainalyzer-context-engine (mock/offline)",
    )


@router.post("", response_model=ChatResponse)
def chat_with_agent(payload: ChatRequest, session: Session = Depends(get_session)):
    context = get_agent_context(session)
    reply, model_used = query_gemini_or_fallback(payload.message, context)
    return ChatResponse(
        reply=reply,
        model_used=model_used,
        grounding_data={
            "pending_approvals": context["pending_approvals_count"],
            "triaged_emails": len(context["recent_emails"]),
            "kill_switch": context["kill_switch_active"],
        },
    )
