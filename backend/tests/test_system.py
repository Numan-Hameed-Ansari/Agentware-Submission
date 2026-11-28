import pytest
from fastapi.testclient import TestClient
from sqlmodel import Session, SQLModel, create_engine
from sqlmodel.pool import StaticPool

from app.main import app
from app.database import get_session
from app.config import settings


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


def test_root_endpoint(client: TestClient):
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert data["project"] == "MAINALYZER"
    assert data["mock_mode"] is True


def test_system_status_endpoint(client: TestClient):
    response = client.get("/api/v1/system/status")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert data["kill_switch_active"] is False
    assert data["pending_approvals_count"] == 0


def test_kill_switch_toggle(client: TestClient):
    response = client.post(
        "/api/v1/system/kill-switch",
        json={"active": True, "reason": "Testing emergency kill switch"}
    )
    assert response.status_code == 200
    data = response.json()
    assert data["kill_switch_active"] is True

    # Check that system status reflects active kill switch
    status_resp = client.get("/api/v1/system/status")
    assert status_resp.json()["kill_switch_active"] is True
