import pytest
from datetime import datetime, timezone
from fastapi.testclient import TestClient
from sqlmodel import Session, SQLModel, create_engine
from sqlmodel.pool import StaticPool

from app.main import app
from app.database import get_session
from app.models import EmailRecord
from app.agent.digest import DailyDigestService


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


def test_daily_digest_service_generation(session: Session):
    # Seed an unanswered urgent email
    email = EmailRecord(
        id="em_dig_01",
        thread_id="th_01",
        sender="boss@corp.com",
        recipient="me@work.com",
        subject="URGENT: Review proposal",
        body_text="Need review ASAP",
        received_at=datetime.now(timezone.utc),
        category="urgent",
        requires_response=True,
        action_requested="Review proposal"
    )
    session.add(email)
    session.commit()

    digest = DailyDigestService.generate_digest(session)
    assert digest.urgent_items_count == 1
    assert digest.unanswered_followups_count == 1
    assert digest.upcoming_meetings_count >= 1
    assert "Good morning!" in digest.summary


def test_daily_digest_api_endpoint(client: TestClient):
    resp = client.get("/api/v1/digest/today")
    assert resp.status_code == 200
    data = resp.json()
    assert "upcoming_meetings" in data
    assert "pending_followups" in data
    assert "summary" in data
