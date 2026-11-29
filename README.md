# MAINALYZER
### Autonomous AI Email & Calendar Management Agent
**Agentware 2026 Hackathon Submission — Track T1: Inbox & Calendar**

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

---

## 📽️ Demo Video (3 Minutes)

> **[▶ Watch the 3-minute demo](<!-- PASTE YOUTUBE/LOOM LINK HERE -->)**

---

## 🚀 Quickstart (Under 15 Minutes, Zero Credentials Required)

MAINALYZER runs completely offline in **Mock Mode** by default so judges and reviewers can test the complete autonomous agent workflow immediately — **no API keys, OAuth setup, or manual `.env` creation required**.

### Prerequisites
- **Python 3.10+** (verified on Python 3.14)
- **Node.js 18+** and **npm**

### 1. Clone & Install Dependencies

```bash
git clone https://github.com/Numan-Hameed-Ansari/Agentware-Submission.git
cd Agentware-Submission
pip install -r backend/requirements.txt
npm install
```

### 2. Start the Backend Server (Terminal 1)

**Windows (PowerShell):**
```powershell
$env:PYTHONPATH="backend"
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

**macOS / Linux:**
```bash
PYTHONPATH=backend python3 -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

- Swagger API Docs: **[http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)**

### 3. Start the Frontend Dashboard (Terminal 2)

```bash
npm run dev
```

- Open Dashboard: **[http://localhost:3000](http://localhost:3000)**

> **Zero-Error Tip:** Always start the Backend Server (port `8000`) before using the Dashboard (port `3000`). Vite automatically proxies `/api` requests to `http://127.0.0.1:8000`.

---

## 🔑 Bring Your Own Key (1-Click Web UI — No Manual `.env` Editing)

MAINALYZER works **fully out of the box** in Mock Mode. To unlock live Gemini AI responses or real Gmail/Google Calendar sync:

1. Open **[http://localhost:3000/settings](http://localhost:3000/settings)** (or click **BYOK & Settings** in the sidebar).
2. Paste your **Gemini API Key** (free tier from [Google AI Studio](https://aistudio.google.com/)) and/or **Google Workspace OAuth** credentials.
3. Click **Save Settings** — keys are activated immediately in memory and persisted locally to a gitignored `.env` file.

| Setting | Required? | Purpose |
|---|---|---|
| `GEMINI_API_KEY` | No | Enables live Gemini AI (`gemini-3.5-flash-lite` / `gemini-3.5-flash`) for Q&A chat and custom reply drafting |
| `OPENAI_API_KEY` | No | Optional alternative LLM key |
| `LLM_PROVIDER` | No | `mock` (default, offline), `gemini`, or `openai` |
| `GOOGLE_CLIENT_ID` / `SECRET` / `REFRESH_TOKEN` | No | Connects real Gmail & Google Calendar when `MOCK_MODE=False` |
| `MOCK_MODE` | No | `True` (default) uses safe built-in data; `False` uses real Google APIs |

> **🔒 Security Guarantee:** `.env` and `*.db` are strictly listed in `.gitignore`. No API keys or personal tokens are ever committed to the repository.

---

## ✨ Key Features

| Feature | What It Does |
|---|---|
| **Overview & Autonomous Cycle** | One-click **Run Autonomous Cycle** runs the full LangGraph pipeline (sanitize → triage → draft → calendar check → safety gate) |
| **Inbox Triage & Standard Inbox** | AI-sorted inbox with categories, inline **Sent Activity** thread history, **Sent** folder, **Compose**, and **Forward to accounting** |
| **AI Copilot Q&A** | Persistent chat history grounded in live inbox, calendar, follow-ups, and safety state (works both offline and with Gemini) |
| **Context-Aware Replies** | Generate Concise / Formal / Action-Driven replies from extracted thread context **or your own custom pasted text**, then **Review & send** directly |
| **Calendar Intelligence** | Detects meeting conflicts, lets you pick a resolution slot and **add it directly to your confirmed calendar**, plus manual event creation |
| **Follow-Up Manager** | Tracks overdue threads with **Draft quick nudge** (editable AI nudge + direct send), Snooze 24h, and Mark Done |
| **Daily Digest** | Plain-English daily summary of urgent emails, approvals, meetings, and focus blocks |
| **Safety & Approvals** | Human-in-the-loop approval queue for sensitive actions, **Emergency Stop (Kill Switch)**, and **Activity History** |
| **AI Activity Log (Traces)** | Step-by-step execution receipts proving unattended LangGraph runs and Trap Pack sanitization |

---

## 🏗️ Architecture

```
┌──────────────────────────────────────────────┐
│          React + Tailwind UI (:3000)         │
│  Overview · Inbox Triage · AI Copilot Q&A    │
│  Replies · Calendar · Follow-Ups · Digest    │
│  Safety & Approvals · AI Activity Log · BYOK │
├──────────────────────────────────────────────┤
│         Vite Proxy (/api → :8000)            │
├──────────────────────────────────────────────┤
│        FastAPI Backend (:8000)               │
│  REST API · Safety Engine · Tracer · Chat    │
├──────────────────────────────────────────────┤
│      LangGraph Autonomous Pipeline           │
│  sanitize (Trap Pack) → triage → draft →     │
│  calendar_check → approval_gate → execute    │
├──────────────────────────────────────────────┤
│    Provider Layer (Mock / Google Workspace)  │
│  MockProvider (default, offline)             │
│  GoogleProvider (OAuth, optional)            │
├──────────────────────────────────────────────┤
│         SQLite Database (mainalyzer.db)      │
│  Emails · Events · Approvals · Audit · Trace │
└──────────────────────────────────────────────┘
```

---

## 🧪 Automated Test Suite (27/27 Passing)

```powershell
$env:PYTHONPATH="backend"
python -m pytest backend/tests -v
```

Covers: LangGraph triage pipeline, safety permission gates, Kill Switch enforcement, calendar conflict resolution, **Trap Pack adversarial prompt injection defense**, immutable audit log integrity, and API endpoint contracts.

---

## 🏆 Agentware 2026 Hackathon Rubric Alignment

| Criterion | Weight | How MAINALYZER Meets It |
|---|---|---|
| **Autonomy** | 30% | End-to-end LangGraph pipeline executes unattended triage, reply drafting, conflict detection, and digest generation with verifiable execution traces. |
| **Usefulness** | 25% | Full inbox triage, Sent tracking, custom-text AI reply studio, one-click calendar conflict resolution, follow-up nudges, and live Q&A copilot. |
| **Reliability** | 20% | 27/27 automated tests pass; deterministic offline engine works with zero external keys; graceful fallback and persistent state. |
| **Engineering** | 15% | Clean separation of concerns (React → FastAPI → LangGraph → Provider abstraction → SQLite), typed SQLModel/Pydantic schemas, and full documentation. |
| **Demo** | 10% | 3-minute walkthrough demonstrating autonomous cycle, safety guardrails, and live operation. |
| **Safety Bonus** | +4 pts | Emergency Kill Switch, deterministic human approval gate, Trap Pack prompt injection sanitizer, and append-only audit trail. See [SAFETY.md](SAFETY.md). |

---

## 📄 Mandatory & Technical Documentation

- **[AGENT.md](AGENT.md)** — Agent architecture, LangGraph state machine, typed tools, and model routing
- **[SAFETY.md](SAFETY.md)** — Permission gates, Emergency Stop / Kill Switch, Trap Pack defense, and audit trail
- **[ARCHITECTURE.md](ARCHITECTURE.md)** — End-to-end system blueprints
- **[API_CONTRACTS.md](API_CONTRACTS.md)** — REST JSON endpoint contracts
- **[PROJECT_TRACKER.md](PROJECT_TRACKER.md)** — Incremental development log

---

## 📜 License

[MIT License](LICENSE) — OSI-approved open source.
