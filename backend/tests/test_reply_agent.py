import pytest
from datetime import datetime, timezone
from sqlmodel import Session, select

from app.agent.graph import main_agent
from app.models import ApprovalQueueItem
from app.database import engine
from app.config import settings


def test_full_pipeline_drafts_and_queues_reply():
    settings.KILL_SWITCH_ACTIVE = False
    state = {
        "email_id": "em_reply_01",
        "thread_id": "th_reply_01",
        "sender": "sarah.lead@partner.org",
        "recipient": "me@work.com",
        "subject": "Can we sync on Q1 deliverables?",
        "body_text": "Hi, do you have 30 minutes tomorrow to discuss deliverables? Let me know.",
        "received_at": datetime.now(timezone.utc).isoformat(),
        "trace_steps": []
    }

    result = main_agent.invoke(state)

    # Check Triage
    assert result["is_safe"] is True
    assert result["triage"]["requires_response"] is True
    assert result["triage"]["is_scheduling_request"] is True

    # Check Proposed Reply
    assert result["proposed_reply"] is not None
    assert "Sarah" in result["proposed_reply"]
    assert "MAINALYZER" in result["proposed_reply"]

    # Check Safety Routing
    assert result["action_status"] == "queued_for_approval"
    queue_id = result["approval_queue_id"]
    assert queue_id is not None

    # Verify item exists in database approval queue
    with Session(engine) as session:
        item = session.get(ApprovalQueueItem, queue_id)
        assert item is not None
        assert item.status == "pending"
        assert item.action_type == "send_email_reply"
        assert item.risk_level == "high"


def test_full_pipeline_no_reply_for_promotions():
    state = {
        "email_id": "em_promo_02",
        "thread_id": "th_promo_02",
        "sender": "marketing@saas.com",
        "recipient": "me@work.com",
        "subject": "Exclusive Discount - 50% off",
        "body_text": "Click here to buy our software at a discount. Unsubscribe anytime.",
        "received_at": datetime.now(timezone.utc).isoformat(),
        "trace_steps": []
    }

    result = main_agent.invoke(state)
    assert result["proposed_reply"] is None
    assert result["action_status"] == "no_action_needed"
    assert result["approval_queue_id"] is None
