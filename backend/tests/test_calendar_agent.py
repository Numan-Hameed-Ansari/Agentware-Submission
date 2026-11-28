import pytest
from datetime import datetime, timezone
from app.agent.graph import main_agent
from app.config import settings
from sqlmodel import Session, select
from app.database import engine
from app.models import ApprovalQueueItem


def test_calendar_intelligence_resolves_conflict_and_queues():
    settings.KILL_SWITCH_ACTIVE = False
    state = {
        "email_id": "em_cal_test_01",
        "thread_id": "th_cal_01",
        "sender": "alice.partner@enterprise.io",
        "recipient": "me@work.com",
        "subject": "Sync on Q1 partnership plan tomorrow 2 PM?",
        "body_text": "Can we schedule a 45-minute sync tomorrow afternoon around 2 PM? Please confirm.",
        "received_at": datetime.now(timezone.utc).isoformat(),
        "trace_steps": []
    }

    result = main_agent.invoke(state)

    # 1. Calendar action should be proposed
    assert result["proposed_calendar_action"] is not None
    cal_action = result["proposed_calendar_action"]
    assert "Meeting: Sync" in cal_action["title"]
    assert "alice.partner@enterprise.io" in cal_action["attendees"]
    # In MockCalendarProvider, 2 PM is occupied by Design Review, so conflict should be resolved
    assert cal_action["conflict_resolved"] is True
    assert "15:30" in cal_action["start_time"] or "11:00" in cal_action["start_time"]

    # 2. Both email reply and calendar booking should be routed to approval queue
    with Session(engine) as session:
        cal_items = session.exec(
            select(ApprovalQueueItem).where(
                ApprovalQueueItem.action_type == "create_calendar_event"
            )
        ).all()
        assert len(cal_items) >= 1
        latest_cal = cal_items[-1]
        assert latest_cal.status == "pending"
        assert latest_cal.risk_level == "medium"
