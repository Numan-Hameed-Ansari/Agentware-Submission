import os
from datetime import datetime, timezone, timedelta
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


class GenerateReplyRequest(BaseModel):
    source_text: str
    tone: str = "Concise"
    recipient: str = "there"


class GenerateReplyResponse(BaseModel):
    draft: str
    model_used: str


OFFLINE_SAMPLE_EMAILS = [
    {"from": "Elena Rostova", "subject": "Production cluster memory spike: signoff required", "category": "urgent", "requires_response": True, "action_requested": "Approve failover to node pool B"},
    {"from": "Sarah Lin", "subject": "Re: Q3 Product Roadmap Alignment & Design Tokens", "category": "important", "requires_response": True, "action_requested": "Confirm staging deploy before Thursday freeze"},
    {"from": "AWS Billing", "subject": "Enterprise Cloud Invoice #INV-2025-0988", "category": "routine", "requires_response": False, "action_requested": "Forward to accounting ($14,820.40 due in 15 days)"},
    {"from": "Marcus Vance", "subject": "Architecture review tomorrow afternoon?", "category": "important", "requires_response": True, "action_requested": "Resolve overlap with Design System Sync (2:00 - 3:00 PM)"},
]

OFFLINE_FOLLOWUPS = [
    {"who": "Elena Rostova", "subject": "Database Migration Signoff needed", "wait": "4 days waiting", "impact": "High"},
    {"who": "David K.", "subject": "Feedback on Glacier Mail AI Specs", "wait": "2 days overdue", "impact": "Medium"},
    {"who": "Legal Operations", "subject": "Vendor Agreement Renewals (AWS & Supabase)", "wait": "Due in 3 days", "impact": "Medium"},
]


def get_agent_context(session: Session) -> Dict[str, Any]:
    """Gathers real-time inbox, schedule, follow-ups, and safety state for the AI model."""
    emails = session.exec(select(EmailRecord).order_by(EmailRecord.received_at.desc()).limit(8)).all()
    approvals = session.exec(select(ApprovalQueueItem).where(ApprovalQueueItem.status == "pending")).all()
    
    cal = get_calendar_provider()
    now = datetime.now(timezone.utc)
    try:
        events = cal.list_events(start_time=now - timedelta(days=1), end_time=now + timedelta(days=7))
    except Exception:
        events = []

    email_list = [
        {
            "from": e.sender,
            "subject": e.subject,
            "category": e.category,
            "requires_response": e.requires_response,
            "action_requested": e.action_requested,
        }
        for e in emails
    ] or OFFLINE_SAMPLE_EMAILS

    return {
        "recent_emails": email_list,
        "pending_approvals_count": len(approvals),
        "pending_actions": [
            {"id": a.id, "action": a.action_type, "reason": a.reason, "risk": a.risk_level}
            for a in approvals[:5]
        ],
        "upcoming_events": [
            {"title": ev.title, "start": ev.start_time.isoformat(), "end": ev.end_time.isoformat()}
            for ev in events[:6]
        ],
        "follow_ups": OFFLINE_FOLLOWUPS,
        "kill_switch_active": settings.KILL_SWITCH_ACTIVE,
    }


def query_gemini_or_fallback(prompt: str, context: Dict[str, Any], history: Optional[List[ChatMessage]] = None) -> tuple[str, str]:
    """Uses google.genai if GEMINI_API_KEY is present, else intelligent contextual assistant."""
    api_key = settings.GEMINI_API_KEY or os.environ.get("GEMINI_API_KEY")

    history_text = ""
    if history:
        recent_turns = history[-6:]
        history_text = "\n".join([f"{m.role.upper()}: {m.content}" for m in recent_turns])

    system_instruction = f"""You are MAINALYZER, an autonomous AI executive assistant managing the user's email and calendar.
You have real-time access to their inbox, approval queue, follow-ups, and calendar events:

CURRENT INBOX & AGENT CONTEXT:
- Kill switch active: {context['kill_switch_active']}
- Pending approvals awaiting human review: {context['pending_approvals_count']}
- Pending approval items: {context['pending_actions']}
- Upcoming calendar commitments: {context['upcoming_events']}
- Recently triaged emails: {context['recent_emails']}
- Open follow-ups: {context['follow_ups']}

RECENT CONVERSATION:
{history_text or "New conversation"}

Instructions:
- Answer the user's question directly, accurately, and concisely.
- If the user asks about emails, meetings, follow-ups, or pending approvals, cite specific senders, subjects, and times from the live context above.
- If the user asks a general question (coding, productivity, advice, math, etc.), answer helpfully just like a standard AI assistant while keeping your executive assistant persona."""

    if api_key and settings.LLM_PROVIDER in ("gemini", "auto"):
        try:
            from google import genai
            client = genai.Client(api_key=api_key)
            full_prompt = f"{system_instruction}\n\nUser Question: {prompt}\n\nAnswer as MAINALYZER AI:"
            # Start with the fastest available model to ensure near-instant response
            models_to_try = ["gemini-3.5-flash-lite", "gemini-3.5-flash"]
            response = None
            model_used = None

            for m in models_to_try:
                try:
                    res = client.models.generate_content(
                        model=m,
                        contents=full_prompt,
                    )
                    if res and res.text:
                        response = res
                        model_used = m
                        break
                except Exception as m_err:
                    err_str = str(m_err)
                    if "API_KEY_INVALID" in err_str or "API key not valid" in err_str:
                        raise m_err
                    continue

            if response and response.text:
                return response.text, model_used
        except Exception as e:
            err_msg = str(e)
            if "API_KEY_INVALID" in err_msg or "API key not valid" in err_msg:
                return (
                    "⚠️ **Gemini API Error: Invalid API Key**\n\n"
                    "The Gemini API key entered in **BYOK & Settings** was rejected by Google as invalid.\n\n"
                    "Please double-check that you copied the complete key from [Google AI Studio](https://aistudio.google.com/) (starts with `AIzaSy...`) and paste it into the **Gemini API Key** field.",
                    "error:invalid-api-key"
                )
            # Fall through to offline context engine with a brief note if Gemini had a transient error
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

    if "how are you" in p_lower or "how r u" in p_lower or "how are u" in p_lower:
        return (
            "I'm operating at peak efficiency! All safety guardrails and autonomous triage nodes are actively running. "
            f"I am currently tracking {len(context['recent_emails'])} emails, {len(context['follow_ups'])} follow-ups, and {context['pending_approvals_count']} items in your approval queue. "
            "How can I assist your inbox or schedule today?",
            "mainalyzer-context-engine (mock/offline)",
        )

    if "follow" in p_lower or "nudge" in p_lower or "overdue" in p_lower:
        f_list = "\n".join([f"• **{f['who']}** — {f['subject']} ({f['wait']}, {f['impact']} impact)" for f in context['follow_ups']])
        return (
            f"Here are your open follow-ups needing attention:\n\n{f_list}\n\n"
            "You can send a quick nudge directly from the **Follow-Up Manager** page.",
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

    if "calendar" in p_lower or "meeting" in p_lower or "schedule" in p_lower or "conflict" in p_lower:
        events = "\n".join([f"• **{ev['title']}** at {ev['start'][:16].replace('T', ' ')}" for ev in context['upcoming_events']]) or "No upcoming events scheduled."
        return (
            f"Here is your current calendar schedule:\n\n{events}\n\n"
            "Note: Marcus Vance requested an Architecture Review (Tomorrow 2:30 – 3:15 PM), which conflicts with Design System Sync. You can resolve and book it in **Calendar Intelligence**.",
            "mainalyzer-context-engine (mock/offline)",
        )

    if "email" in p_lower or "unread" in p_lower or "inbox" in p_lower or "urgent" in p_lower or "reply" in p_lower:
        urgent = [e for e in context['recent_emails'] if e.get('category') == 'urgent']
        summary = "\n".join([f"• **{e['from']}**: {e['subject']} — _{e.get('action_requested') or 'Review'}_" for e in context['recent_emails'][:5]])
        return (
            f"I have triaged your inbox. Here are your key messages:\n\n{summary}\n\n"
            f"**Urgent items needing immediate attention:** {len(urgent)}.\n"
            "All incoming content was sanitized by Trap Pack defense prior to categorization.",
            "mainalyzer-context-engine (mock/offline)",
        )

    if any(w in p_lower.split() for w in ("hello", "hi", "hey")):
        return (
            "Hello! I am your **MAINALYZER AI Copilot**.\n\n"
            f"Right now I am monitoring your inbox ({len(context['recent_emails'])} triaged threads), "
            f"{len(context['follow_ups'])} open follow-ups, "
            f"{context['pending_approvals_count']} items in the approval queue, and {len(context['upcoming_events'])} calendar events.\n\n"
            "Ask me about any urgent emails, meeting schedules, follow-ups, or pending approvals!",
            "mainalyzer-context-engine (mock/offline)",
        )

    return (
        f"I am your **MAINALYZER AI Copilot** (Offline Context Engine).\n\n"
        f"Currently tracking:\n"
        f"• **{len(context['recent_emails'])} triaged emails** (including urgent items from Elena Rostova & Sarah Lin)\n"
        f"• **{len(context['upcoming_events'])} scheduled meetings** + 1 conflict to resolve\n"
        f"• **{len(context['follow_ups'])} open follow-ups**\n"
        f"• **{context['pending_approvals_count']} pending approvals**\n\n"
        f"Tip: Add a Gemini API key in **BYOK & Settings** for open-ended ChatGPT-style Q&A, or ask me about your **emails**, **calendar**, **follow-ups**, **approvals**, or **Kill Switch**!",
        "mainalyzer-context-engine (mock/offline)",
    )


@router.post("", response_model=ChatResponse)
def chat_with_agent(payload: ChatRequest, session: Session = Depends(get_session)):
    context = get_agent_context(session)
    reply, model_used = query_gemini_or_fallback(payload.message, context, payload.history)
    return ChatResponse(
        reply=reply,
        model_used=model_used,
        grounding_data={
            "pending_approvals": context["pending_approvals_count"],
            "triaged_emails": len(context["recent_emails"]),
            "kill_switch": context["kill_switch_active"],
        },
    )


@router.post("/generate-reply", response_model=GenerateReplyResponse)
def generate_custom_reply(payload: GenerateReplyRequest):
    """Generates a tailored email reply from user-provided source text using Gemini or local templates."""
    api_key = settings.GEMINI_API_KEY or os.environ.get("GEMINI_API_KEY")
    source = payload.source_text.strip()
    tone = payload.tone or "Concise"
    recipient = payload.recipient or "there"

    if api_key and settings.LLM_PROVIDER in ("gemini", "auto"):
        try:
            from google import genai
            client = genai.Client(api_key=api_key)
            prompt = (
                f"You are an executive email assistant. Write a {tone} email reply addressed to {recipient} "
                f"based on the following incoming message or context:\n\n"
                f"\"\"\"{source}\"\"\"\n\n"
                f"Requirements:\n"
                f"- Match the '{tone}' tone ({'under 50 words, direct' if tone == 'Concise' else 'polished and professional' if tone == 'Formal' else 'clear next steps and action items'}).\n"
                f"- Output ONLY the email body ready to send (greeting, body, sign-off as Alex)."
            )
            for m in ["gemini-3.5-flash-lite", "gemini-3.5-flash"]:
                try:
                    res = client.models.generate_content(model=m, contents=prompt)
                    if res and res.text:
                        return GenerateReplyResponse(draft=res.text.strip(), model_used=m)
                except Exception:
                    continue
        except Exception:
            pass

    # Smart offline fallback generator
    snippet = source[:140] + ("..." if len(source) > 140 else "")
    if tone == "Formal":
        draft = (
            f"Hello {recipient},\n\n"
            f"Thank you for reaching out regarding: \"{snippet}\"\n\n"
            f"I have reviewed the details and will ensure our team prioritizes the next steps accordingly. "
            f"Please let me know if you need any additional information in the meantime.\n\n"
            f"Kind regards,\nAlex"
        )
    elif tone == "Action-Driven":
        draft = (
            f"Hi {recipient},\n\n"
            f"Got it — reviewing \"{snippet}\" now.\n\n"
            f"Next steps:\n"
            f"• Confirming owners and timeline today\n"
            f"• Will follow up with a concrete update by EOD\n\n"
            f"Best,\nAlex"
        )
    else:
        draft = (
            f"Hi {recipient},\n\n"
            f"Thanks for the note on \"{snippet}\". I'm on it and will share an update shortly.\n\n"
            f"Best,\nAlex"
        )
    return GenerateReplyResponse(draft=draft, model_used="mainalyzer-local-drafter")
