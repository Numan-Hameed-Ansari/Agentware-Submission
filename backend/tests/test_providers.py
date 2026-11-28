from datetime import datetime, timedelta, timezone
import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.providers.factory import get_email_provider, get_calendar_provider
from app.providers.mock_provider import MockEmailProvider, MockCalendarProvider

client = TestClient(app)


def test_mock_email_provider_list_and_get():
    provider = get_email_provider()
    emails = provider.list_emails()
    assert len(emails) >= 4
    
    first = emails[0]
    fetched = provider.get_email(first.id)
    assert fetched is not None
    assert fetched.subject == first.subject


def test_mock_email_provider_send_and_read():
    provider = MockEmailProvider()
    res = provider.send_email(to="test@example.com", subject="Hello", body="Test message")
    assert res is True
    assert len(provider.sent_emails) == 1
    assert provider.sent_emails[0]["to"] == "test@example.com"

    # Test mark as read
    email_id = provider.emails[0].id
    provider.mark_as_read(email_id)
    assert provider.get_email(email_id).is_read is True


def test_mock_calendar_provider_conflicts_and_booking():
    cal = MockCalendarProvider()
    now = datetime.now(timezone.utc)
    tomorrow = now + timedelta(days=1)

    # 14:00 - 15:00 is occupied by "Architecture Design Review"
    busy_start = tomorrow.replace(hour=14, minute=15, second=0, microsecond=0)
    busy_end = tomorrow.replace(hour=14, minute=45, second=0, microsecond=0)
    assert cal.check_availability(busy_start, busy_end) is False

    # 11:00 - 12:00 is free
    free_start = tomorrow.replace(hour=11, minute=0, second=0, microsecond=0)
    free_end = tomorrow.replace(hour=11, minute=45, second=0, microsecond=0)
    assert cal.check_availability(free_start, free_end) is True

    # Book event
    new_evt = cal.create_event(
        title="Sync with Alice",
        start_time=free_start,
        end_time=free_end,
        attendees=["alice.partner@enterprise.io", "me@work.com"]
    )
    assert new_evt.id is not None
    assert cal.check_availability(free_start, free_end) is False


def test_inbox_and_calendar_api_endpoints():
    # Test GET /api/v1/inbox/emails
    resp = client.get("/api/v1/inbox/emails")
    assert resp.status_code == 200
    emails = resp.json()
    assert len(emails) >= 4
    assert any("URGENT" in e["subject"] for e in emails)

    # Test GET /api/v1/calendar/events
    cal_resp = client.get("/api/v1/calendar/events")
    assert cal_resp.status_code == 200
    events = cal_resp.json()
    assert len(events) >= 2
    assert any("Architecture Design Review" in ev["title"] for ev in events)
