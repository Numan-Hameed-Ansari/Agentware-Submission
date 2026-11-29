# MAINALYZER
### Autonomous AI Email & Calendar Management Agent
**Agentware 2026 Hackathon Submission — Track T1: Inbox & Calendar**

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

---

## 📽️ Demo Video

> **[▶ Watch the 3-minute demo](<!-- PASTE YOUTUBE/LOOM LINK HERE -->)**

---

## 🚀 Quickstart (Under 15 Minutes, Zero Credentials Required)

MAINALYZER runs completely offline in **Mock Mode** by default so judges and reviewers can test the complete autonomous agent workflow immediately — no Google Workspace OAuth or cloud API credentials needed.

### Prerequisites
- Python 3.10+
- Node.js 18+ and npm

### 1. Clone & Install

```bash
git clone https://github.com/Numan-Hameed-Ansari/Agentware-Submission.git
cd Agentware-Submission
pip install -r backend/requirements.txt
npm install
```

### 2. Start Backend Server

```powershell
# From repository root:
$env:PYTHONPATH="backend"
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

- Swagger API Docs: [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)

### 3. Start Frontend Dashboard

```powershell
# From repository root (new terminal):
npm run dev
```

- Dashboard: **[http://localhost:3000](http://localhost:3000)**

### 4. (Optional) Enable Gemini AI

To use real LLM-powered triage and replies instead of the built-in rule engine, create a `.env` file:

```
GEMINI_API_KEY=your_key_here
MOCK_MODE=True
```

The agent works fully without an API key — the rule-based engine handles triage, replies, and calendar analysis autonomously.

---

## ✨ Features

| Feature | Description |
|---|---|
| **Inbox Triage** | Autonomous email classification (Urgent / Action Required / FYI / Spam) with priority scoring |
| **Smart Reply Studio** | AI-generated context-aware email replies with one-click approve/edit/reject |
| **Calendar Intelligence** | Conflict detection, scheduling optimization, and meeting prep summaries |
| **Follow-Up Tracker** | Auto-detects stale threads and surfaces actionable reminders |
| **Daily Digest** | Morning briefing with email summary, calendar overview, and pending items |
| **AI Chat Assistant** | Natural-language Q&A about your inbox, calendar, and agent status |
| **Autonomous Cycle** | One-click "Run Autonomous Cycle" triggers the full LangGraph pipeline end-to-end |
| **Kill Switch** | Instant emergency stop — halts all agent actions immediately |
| **Approval Queue** | Human-in-the-loop gate for sensitive actions (external sends, calendar changes) |
| **Execution Traces** | Full per-step timing and decision audit trail for every agent run |
| **Trap Pack Defense** | Prompt injection isolation, control-character stripping, PII sanitization |
| **Immutable Audit Log** | Append-only database recording every actor, action, timestamp, and status |

---

## 🏗️ Architecture

```
┌──────────────────────────────────────┐
│          React + Tailwind UI         │
│  Dashboard · Inbox · ReplyStudio    │
│  Calendar · FollowUps · Digest      │
│  Chat · Approvals · Traces          │
├──────────────────────────────────────┤
│           Vite Dev Proxy             │
│         /api → :8000                 │
├──────────────────────────────────────┤
│        FastAPI Backend (:8000)       │
│  REST API · Safety Engine · Tracer   │
├──────────────────────────────────────┤
│      LangGraph Orchestration         │
│  triage → classify → route →        │
│  reply_draft → calendar_check →     │
│  followup_scan → digest_build →     │
│  approval_gate → execute            │
├──────────────────────────────────────┤
│    Provider Layer (Mock / Google)    │
│  MockProvider (default, offline)     │
│  GoogleProvider (OAuth, optional)    │
├──────────────────────────────────────┤
│         SQLite Database              │
│  Emails · Events · Approvals ·      │
│  Audit Logs · Execution Traces      │
└──────────────────────────────────────┘
```

---

## 🧪 Running Tests (27/27 Pass)

```powershell
$env:PYTHONPATH="backend"
python -m pytest backend/tests -v
```

Tests cover: LangGraph triage pipeline, safety permission routing, calendar conflict resolution, Trap Pack prompt injection defense, audit trail integrity, and API endpoint contracts.

---

## 🏆 Hackathon Rubric Alignment

| Criterion | Weight | How MAINALYZER Addresses It |
|---|---|---|
| **Autonomy** | 30% | LangGraph pipeline runs end-to-end with zero human input. One-click "Run Autonomous Cycle" triggers triage → classify → reply → calendar → follow-up → digest. Full execution traces prove unattended operation. |
| **Usefulness** | 25% | Triages real email patterns, drafts contextual replies, detects calendar conflicts, tracks follow-ups, generates daily digest — all from a single dashboard. |
| **Reliability** | 20% | 27/27 tests passing. Deterministic fallback engine works without any API keys. Kill switch + approval queue prevent runaway actions. Graceful error handling throughout. |
| **Engineering** | 15% | Clean separation: React UI → FastAPI → LangGraph → Provider Layer → SQLite. Typed models (SQLModel/Pydantic). Modular node-based graph. Comprehensive docs (AGENT.md, SAFETY.md, ARCHITECTURE.md, API_CONTRACTS.md). |
| **Demo** | 10% | 3-minute video walkthrough covering autonomous cycle, safety guardrails, and live mock-mode operation. |
| **Safety Bonus** | +4 pts | Kill switch, deterministic permission engine, Trap Pack defense (prompt injection isolation), immutable audit trail, PII sanitization. See [SAFETY.md](SAFETY.md). |

---

## 📄 Documentation

| Document | Purpose |
|---|---|
| [AGENT.md](AGENT.md) | Agent architecture, LangGraph state machine, typed tools, model configurations |
| [SAFETY.md](SAFETY.md) | Permission gates, kill switch, prompt injection defense, audit trail |
| [ARCHITECTURE.md](ARCHITECTURE.md) | End-to-end technical blueprints and data flow |
| [API_CONTRACTS.md](API_CONTRACTS.md) | REST JSON endpoint contracts |
| [PROJECT_TRACKER.md](PROJECT_TRACKER.md) | Incremental development record |

---

## 🗂️ Project Structure

```
Agentware-Submission/
├── backend/
│   ├── app/
│   │   ├── agent/          # LangGraph nodes & orchestration
│   │   ├── api/            # FastAPI route handlers
│   │   ├── providers/      # Mock & Google email/calendar providers
│   │   ├── safety/         # Permission engine, audit, sanitizer
│   │   ├── tracer/         # Execution trace engine
│   │   ├── config.py       # Settings (MOCK_MODE, keys)
│   │   ├── database.py     # SQLite engine
│   │   ├── main.py         # FastAPI app entrypoint
│   │   └── models.py       # SQLModel schemas
│   ├── tests/              # 27 pytest tests
│   └── requirements.txt
├── src/
│   ├── components/         # Navbar, Sidebar, UI primitives
│   ├── context/            # InboxContext (global state)
│   ├── pages/              # Dashboard, Inbox, ReplyStudio, Calendar,
│   │                       # FollowUps, DailyDigest, Approvals,
│   │                       # Traces, AssistantChat
│   └── services/           # API client (api.js)
├── AGENT.md
├── SAFETY.md
├── ARCHITECTURE.md
├── API_CONTRACTS.md
├── PROJECT_TRACKER.md
├── LICENSE                 # MIT
├── package.json
├── vite.config.js
└── tailwind.config.js
```

---

## 📜 License

[MIT License](LICENSE) — OSI-approved open source.
