# MAINALYZER
### Autonomous AI Email & Calendar Management Agent
**Agentware 2026 Hackathon Submission – Track T1: Inbox & Calendar**

---

## 📽️ Demo Video (3 minutes)
> **[▶ Watch the demo video](<INSERT_YOUR_YOUTUBE_OR_LOOM_LINK_HERE>)**

---

## 🚀 Quickstart (Under 15 minutes, Zero‑Credentials Required)
MAINALYZER runs entirely in **Mock Mode** by default, so judges can evaluate the full autonomous workflow without any external keys or OAuth configuration.

### Prerequisites
- **Python 3.10+** (tested on 3.14)
- **Node.js 18+** and **npm**
- **Git** (for cloning the repository)

### 1️⃣ Clone the repository & install dependencies
```bash
git clone https://github.com/Numan-Hameed-Ansari/Agentware-Submission.git
cd Agentware-Submission
# Backend Python dependencies
pip install -r backend/requirements.txt
# Front‑end JavaScript dependencies
npm install
```

### 2️⃣ Start the Backend Server (Terminal 1)
> **Important:** The backend *must* be running before the dashboard starts.

#### Windows (PowerShell)
```powershell
$env:PYTHONPATH = "backend"
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

#### macOS / Linux
```bash
PYTHONPATH=backend python3 -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

- Swagger UI: <http://127.0.0.1:8000/docs>

### 3️⃣ Start the Front‑end Dashboard (Terminal 2)
```bash
npm run dev
```
- Open the UI at <http://localhost:3000>

---

## 🔑 Bring‑Your‑Own‑Key (BYOK) – 1‑Click Web UI
MAINALYZER works out‑of‑the‑box in mock mode. To unlock **live Gemini** responses or **real Google Workspace** integration:
1. Navigate to **Settings** → **BYOK & Settings** (`http://localhost:3000/settings`).
2. Paste your **Gemini API Key** (free tier from [Google AI Studio](https://aistudio.google.com/)).
3. (Optional) Add Google OAuth credentials (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REFRESH_TOKEN`).
4. Click **Save Settings** – the keys are stored only in a git‑ignored `.env` file and loaded into memory.

| Setting | Required? | Purpose |
|---|---|---|
| `GEMINI_API_KEY` | No | Enables live Gemini (`gemini‑3.5‑flash‑lite` / `gemini‑3.5‑flash`). |
| `OPENAI_API_KEY` | No | Alternative LLM provider. |
| `LLM_PROVIDER` | No | `mock` (default), `gemini`, or `openai`. |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` / `GOOGLE_REFRESH_TOKEN` | No | Real Gmail & Calendar sync when `MOCK_MODE=False`. |
| `MOCK_MODE` | No | `True` (default) uses safe built‑in sample data; `False` activates real Google APIs. |

> **🔒 Security Guarantee:** `.env` and the SQLite database are listed in `.gitignore`. No secrets are ever committed.

---

## ✨ Key Features
| Feature | Description |
|---|---|
| **Overview & Autonomous Cycle** | One‑click *Run Autonomous Cycle* executes the full LangGraph pipeline (sanitize → triage → draft → calendar check → safety gate). |
| **Inbox Triage & Sent Tracking** | AI‑sorted inbox, inline thread view, **Sent** folder, compose, and *Forward to Accounting* action. |
| **AI Copilot Q&A** | Context‑aware chat grounded in live inbox, calendar, follow‑ups, and safety state (offline fallback available). |
| **Context‑Aware Replies** | Generate concise, formal, or action‑driven replies from thread context or custom‑pasted text; review & send in‑app. |
| **Calendar Intelligence** | Detects meeting conflicts, suggests resolution slots, and adds confirmed events directly to Google Calendar. |
| **Follow‑Up Manager** | Lists overdue threads, drafts quick nudges, supports snooze & mark‑done actions. |
| **Daily Digest** | Plain‑English summary of urgent emails, approvals, meetings, and focus blocks. |
| **Safety & Approvals** | Human‑in‑the‑loop approval queue, emergency *Kill Switch*, and immutable activity log. |
| **AI Activity Log (Traces)** | Step‑by‑step execution receipts proving unattended LangGraph runs and trap‑pack sanitization. |

---

## 🏗️ Architecture
```text
┌──────────────────────────────────────────────┐
│          React + Tailwind UI (:3000)         │
│  Overview · Inbox · AI Copilot Q&A · Replies │
│  Calendar · Follow‑Ups · Digest · Safety     │
├──────────────────────────────────────────────┤
│         Vite Proxy (/api → :8000)            │
├──────────────────────────────────────────────┤
│        FastAPI Backend (:8000)               │
│  REST API · Safety Engine · Tracer · Chat    │
├──────────────────────────────────────────────┤
│      LangGraph Autonomous Pipeline           │
│  sanitize → triage → draft → calendar_check │
│  → approval_gate → execute                  │
├──────────────────────────────────────────────┤
│    Provider Layer (Mock / Google Workspace)   │
│  MockProvider (offline)   GoogleProvider     │
├──────────────────────────────────────────────┤
│      SQLite Database (mainalyzer.db)         │
│  Emails · Events · Approvals · Audit · Trace │
└──────────────────────────────────────────────┘
```

---

## 🧪 Automated Test Suite (27 / 27 Passing)
```powershell
# Windows PowerShell
$env:PYTHONPATH = "backend"
python -m pytest backend/tests -v
```
The suite validates:
- Full LangGraph autonomous pipeline
- Safety permission gates & Kill Switch enforcement
- Calendar conflict resolution
- Trap‑Pack adversarial prompt‑injection defense
- Immutable audit‑log integrity and API contract compliance

---

## 🏆 Hackathon Rubric Alignment
| Criterion | Weight | How MAINALYZER Meets It |
|---|---|---|
| **Autonomy** | 30 % | End‑to‑end LangGraph pipeline runs unattended, producing verifiable traces. |
| **Usefulness** | 25 % | Complete inbox triage, sent‑tracking, custom‑text reply studio, calendar conflict resolution, follow‑up nudges, and live Q&A. |
| **Reliability** | 20 % | 27 / 27 tests pass; deterministic offline engine works with zero external keys; graceful fallback on API errors. |
| **Engineering** | 15 % | Clean separation (React ↔ FastAPI ↔ LangGraph ↔ Provider ↔ SQLite), typed Pydantic/SQLModel schemas, full documentation. |
| **Demo** | 10 % | 3‑minute walkthrough shows autonomous cycle, safety guardrails, and live operation. |
| **Safety Bonus** | +4 pts | Emergency Kill Switch, human‑approval gate, Trap‑Pack sanitizer, append‑only audit trail (see `SAFETY.md`). |

---

## 📄 Mandatory & Technical Documentation
- **[AGENT.md](AGENT.md)** – LangGraph state‑machine, typed tools, model routing.  
- **[SAFETY.md](SAFETY.md)** – Permission gates, Kill Switch, Trap‑Pack defense, audit trail.  
- **[ARCHITECTURE.md](ARCHITECTURE.md)** – Detailed system blueprints.  
- **[API_CONTRACTS.md](API_CONTRACTS.md)** – REST JSON endpoint specifications.  
- **[PROJECT_TRACKER.md](PROJECT_TRACKER.md)** – Incremental development log.  

---

## 📦 Production Build (Optional)
If you want a static production bundle:
```bash
# Build the React app
npm run build
# The static files are emitted to `dist/`
# Serve them with any static file server, e.g.
python -m http.server 8080 --directory dist
```
The built UI continues to proxy API calls to the running FastAPI backend.

---

## 📜 License
[MIT License](LICENSE) — OSI‑approved open source.
