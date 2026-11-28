<<<<<<< HEAD
# Mailalyzer – Mail AI (frontend)
```
npm install
npm run dev      # http://localhost:5173
npm run build
```
Pages: Overview, Inbox Triage, Context-Aware Replies, Calendar Intelligence, Follow-Up Manager, Daily Digest.
Sample data lives in `src/data/data.js`; tokens (colors, font) in `tailwind.config.js`.
=======
# MAINALYZER
### Autonomous AI Email & Calendar Management Agent
**Agentware 2026 Hackathon Submission — Track 1: Inbox & Calendar**

---

## 🚀 Quickstart (Under 15 Minutes, Zero Credentials Required)

MAINALYZER runs completely offline in **Mock Mode** by default so judges and reviewers can test the complete autonomous agent workflow immediately without configuring Google Workspace OAuth or cloud API credentials.

### Prerequisites
- Python 3.10+
- Node.js 18+ and npm

### 1. Start Backend Server
```powershell
# In repository root:
$env:PYTHONPATH="backend"
pip install -r backend/requirements.txt
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```
- Backend API Docs (Swagger): [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)

### 2. Start Frontend Dashboard
```powershell
# In a new terminal:
cd frontend
npm install
npm run dev
```
- Open Dashboard in browser: **[http://localhost:3000](http://localhost:3000)**

---

## 🧪 Running Automated Tests (100% Pass Rate)

Run the full pytest suite (including LangGraph triage, safety routing, calendar conflict resolution, and the official Trap Pack injection suite):

```powershell
$env:PYTHONPATH="backend"
python -m pytest backend/tests -v
```

---

## 🛡️ Hackathon Safety & Architecture Pillars

1. **Mandatory Documentation:**
   - [AGENT.md](file:///c:/Programming/Agentware/Agentware-Submission/AGENT.md): Agent architecture, LangGraph state machine, typed tools, model configurations.
   - [SAFETY.md](file:///c:/Programming/Agentware/Agentware-Submission/SAFETY.md): Explicit permission gates, kill switch, prompt injection defense, audit trail.
   - [ARCHITECTURE.md](file:///c:/Programming/Agentware/Agentware-Submission/ARCHITECTURE.md): End-to-end technical blueprints.
   - [API_CONTRACTS.md](file:///c:/Programming/Agentware/Agentware-Submission/API_CONTRACTS.md): REST JSON contracts.
   - [PROJECT_TRACKER.md](file:///c:/Programming/Agentware/Agentware-Submission/PROJECT_TRACKER.md): Incremental development record.

2. **Core Safety Guardrails (+4 Safety Bonus Points):**
   - **Emergency Kill Switch:** Instant UI toggle and backend gate halting all agent actions.
   - **Deterministic Permission Engine:** LLMs cannot execute sensitive actions (sending external emails, modifying calendar events) without human approval.
   - **Trap Pack Defense:** Untrusted email parser isolating indirect prompt injections and stripping control characters.
   - **Immutable Audit Trail:** Append-only database recording every actor, action, timestamp, and status.
   - **Verifiable Execution Traces:** Per-step timing and receipts proving unattended execution for hackathon scoring.

---

## 📜 License
MIT License.
>>>>>>> origin/main
