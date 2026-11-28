import pytest
import json
from sqlmodel import Session, SQLModel, create_engine, select
from sqlmodel.pool import StaticPool
from fastapi.testclient import TestClient

from app.main import app
from app.database import get_session
from app.config import settings
from app.safety.engine import SafetyEngine, ActionType
from app.safety.audit import AuditLogger
from app.models import AuditLogEntry, ApprovalQueueItem


@pytest.fixture(name="session")
def session_fixture():
    engine = create_engine(
        "sqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    SQLModel.metadata.create_all(engine)
    with Session(engine) as session:
        yield session


@pytest.fixture(name="client")
def client_fixture(session: Session):
    def get_session_override():
        return session

    app.dependency_overrides[get_session] = get_session_override
    client = TestClient(app)
    yield client
    app.dependency_overrides.clear()


def test_safe_read_action_allowed(session: Session):
    settings.KILL_SWITCH_ACTIVE = False
    allowed, msg, item = SafetyEngine.evaluate_and_route(
        session=session,
        actor="test_agent",
        action_type=ActionType.READ_EMAIL,
        payload={"email_id": "123"}
    )
    assert allowed is True
    assert item is None
    assert "Safe autonomous action" in msg


def test_sensitive_action_queued_for_approval(session: Session):
    settings.KILL_SWITCH_ACTIVE = False
    allowed, msg, item = SafetyEngine.evaluate_and_route(
        session=session,
        actor="test_agent",
        action_type=ActionType.SEND_EMAIL_REPLY,
        payload={"recipient": "boss@corp.com", "body": "I will attend."}
    )
    assert allowed is False
    assert item is not None
    assert item.status == "pending"
    assert item.action_type == "send_email_reply"
    assert item.risk_level == "high"


def test_kill_switch_blocks_all_actions(session: Session):
    settings.KILL_SWITCH_ACTIVE = True
    allowed, msg, item = SafetyEngine.evaluate_and_route(
        session=session,
        actor="test_agent",
        action_type=ActionType.READ_EMAIL,
        payload={"email_id": "123"}
    )
    assert allowed is False
    assert item is None
    assert "Emergency Kill Switch" in msg
    settings.KILL_SWITCH_ACTIVE = False


def test_approvals_api_lifecycle(client: TestClient, session: Session):
    settings.KILL_SWITCH_ACTIVE = False
    # 1. Queue a sensitive action
    _, _, item = SafetyEngine.evaluate_and_route(
        session=session,
        actor="test_agent",
        action_type=ActionType.CREATE_CALENDAR_EVENT,
        payload={"title": "Client Sync", "time": "2026-11-28T10:00:00Z"},
        reason="Client requested meeting"
    )

    # 2. Query pending approvals via API
    resp = client.get("/api/v1/approvals?status=pending")
    assert resp.status_code == 200
    approvals = resp.json()
    assert len(approvals) == 1
    assert approvals[0]["id"] == item.id
    assert approvals[0]["risk_level"] == "medium"

    # 3. Approve via API
    decision_resp = client.post(
        f"/api/v1/approvals/{item.id}/decision",
        json={"decision": "approve", "decision_notes": "Looks good to book"}
    )
    assert decision_resp.status_code == 200
    assert decision_resp.json()["status"] == "approved"

    # 4. Check Audit Log endpoint
    audit_resp = client.get("/api/v1/approvals/audit-log")
    assert audit_resp.status_code == 200
    logs = audit_resp.json()
    assert len(logs) >= 2  # queued + approved
