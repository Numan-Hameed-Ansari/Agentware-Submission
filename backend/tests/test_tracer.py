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


def test_autonomous_run_and_trace_receipt(client: TestClient):
    from app.providers.factory import get_email_provider
    provider = get_email_provider()
    if hasattr(provider, 'reset_state'):
        provider.reset_state()

    settings.KILL_SWITCH_ACTIVE = False
    # 1. Trigger autonomous run via API
    resp = client.post("/api/v1/agent/run")
    assert resp.status_code == 200
    data = resp.json()

    assert data["status"] == "completed"
    assert data["processed_count"] >= 4
    assert data["threats_flagged"] >= 1  # Trap Pack sample email neutralized
    assert data["approvals_generated"] >= 1
    trace_id = data["trace_id"]
    assert trace_id.startswith("trace_")

    # 2. Query trace receipts list
    list_resp = client.get("/api/v1/agent/traces")
    assert list_resp.status_code == 200
    traces = list_resp.json()
    assert len(traces) >= 1
    assert any(t["id"] == trace_id for t in traces)

    # 3. Query individual trace receipt
    item_resp = client.get(f"/api/v1/agent/traces/{trace_id}")
    assert item_resp.status_code == 200
    trace_detail = item_resp.json()
    assert trace_detail["id"] == trace_id
    assert len(trace_detail["steps"]) >= 4
    first_step = trace_detail["steps"][0]
    assert "email_id" in first_step
    assert "duration_ms" in first_step
    assert "substeps" in first_step
