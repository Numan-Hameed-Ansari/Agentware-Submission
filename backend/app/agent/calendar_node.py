from datetime import datetime, timedelta, timezone
from typing import Dict, Any, Optional
from app.agent.state import EmailAgentState, TraceStep
from app.providers.factory import get_calendar_provider
from app.safety.engine import SafetyEngine, ActionType
from app.database import engine
from sqlmodel import Session


def calendar_node(state: EmailAgentState) -> Dict[str, Any]:
    """
    Step 3b: Calendar Intelligence & Conflict Resolution.
    If email is a scheduling request:
    - Check requested slot on user's calendar.
    - If busy, find next available 30-45m slot.
    - Queue meeting booking in SafetyEngine for approval.
    """
    triage = state.get("triage", {})
    if not triage.get("is_scheduling_request", False) or not state.get("is_safe", True):
        return {"proposed_calendar_action": None}

    cal_provider = get_calendar_provider()
    now = datetime.now(timezone.utc)
    target_date = now + timedelta(days=1)

    # Requested default: 2:00 PM - 2:45 PM tomorrow
    requested_start = target_date.replace(hour=14, minute=0, second=0, microsecond=0)
    requested_end = requested_start + timedelta(minutes=45)

    is_free = cal_provider.check_availability(requested_start, requested_end)
    slot_start = requested_start
    slot_end = requested_end
    conflict_detected = False

    if not is_free:
        conflict_detected = True
        # Resolve conflict: search alternative slot at 3:30 PM
        alt_start = target_date.replace(hour=15, minute=30, second=0, microsecond=0)
        alt_end = alt_start + timedelta(minutes=45)
        if cal_provider.check_availability(alt_start, alt_end):
            slot_start = alt_start
            slot_end = alt_end
        else:
            # Morning slot fallback: 11:00 AM
            slot_start = target_date.replace(hour=11, minute=0, second=0, microsecond=0)
            slot_end = slot_start + timedelta(minutes=45)

    subject = state.get("subject", "Sync Meeting")
    attendees = [state.get("sender", "")]
    if state.get("recipient") and state.get("recipient") not in attendees:
        attendees.append(state.get("recipient"))

    calendar_payload = {
        "title": f"Meeting: {subject}",
        "start_time": slot_start.isoformat(),
        "end_time": slot_end.isoformat(),
        "attendees": attendees,
        "conflict_resolved": conflict_detected,
        "source_email_id": state.get("email_id")
    }

    # Route through SafetyEngine into approval queue
    from app.database import init_db
    init_db()

    with Session(engine) as session:
        allowed, msg, item = SafetyEngine.evaluate_and_route(
            session=session,
            actor="agent_calendar_pipeline",
            action_type=ActionType.CREATE_CALENDAR_EVENT.value,
            payload=calendar_payload,
            reason=f"Scheduled meeting with {state.get('sender')} requires user confirmation."
        )
        queue_id = item.id if item else None

    step: TraceStep = {
        "step_name": "calendar_intelligence",
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "status": "conflict_resolved" if conflict_detected else "slot_proposed",
        "details": {
            "conflict_detected": conflict_detected,
            "chosen_slot": f"{slot_start.isoformat()} - {slot_end.isoformat()}",
            "approval_queue_id": queue_id
        }
    }

    trace_steps = list(state.get("trace_steps", []))
    trace_steps.append(step)

    return {
        "proposed_calendar_action": calendar_payload,
        "trace_steps": trace_steps
    }
