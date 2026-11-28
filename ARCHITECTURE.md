# MAINALYZER Architecture Specification

## 1. System Overview

MAINALYZER is an autonomous AI agent for managing inboxes and schedules. The architecture guarantees:
- Complete zero-credential local startup within 15 minutes (Mock Mode default).
- Strict separation between untrusted inputs (emails) and agent decision logic.
- An impenetrable Human-in-the-Loop permission engine before any external communication or calendar mutations.
- Verifiable autonomous execution trace recording for hackathon evaluation.

```
+-------------------------------------------------------------+
|                      React Frontend                         |
|   (Inbox Triage, Live Trace, Approval Queue, Kill Switch)   |
+------------------------------+------------------------------+
                               | REST / SSE
+------------------------------v------------------------------+
|                    FastAPI Backend Core                     |
|  +---------------------+  +-------------------------------+ |
|  |   Safety Engine     |  |     Execution Trace Engine    | |
|  | - Hardcoded Policy  |  | - Tamper-evident log          | |
|  | - Kill Switch Gate  |  | - Step duration / receipt     | |
|  +----------+----------+  +---------------+---------------+ |
|             |                             |                 |
|  +----------v-----------------------------v---------------+ |
|  |             LangGraph Agent Orchestrator               | |
|  |  [Sanitizer] -> [Triage] -> [Reply / Calendar Router]  | |
|  |              -> [Policy Check] -> [Queue / Action]     | |
|  +--------------------------+-----------------------------+ |
|                             |                               |
|  +--------------------------v-----------------------------+ |
|  |             Provider Abstraction Layer                 | |
|  |  +---------------------------------------------------+ | |
|  |  | Mock Provider (Default)   |  Google Workspace API | | |
|  |  +---------------------------+-----------------------+ | |
|  +--------------------------+-----------------------------+ |
+------------------------------|------------------------------+
                               v
                       SQLite Database
    (Emails, Calendar Events, Actions, Approval Queue, Traces)
```

## 2. Core Subsystems

### 2.1 Provider Abstraction Layer (`providers/`)
All email and calendar access is abstracted through unified abstract interfaces:
- `EmailProvider`: `list_emails()`, `get_email(id)`, `send_email(...)`, `mark_as_read(id)`
- `CalendarProvider`: `get_events(range)`, `check_availability(range)`, `create_event(...)`

**Mock Provider:** Shipped pre-seeded with realistic scenarios (meeting requests, urgent client issues, promotional emails, thread histories, and the Hackathon Trap Pack with prompt injection payloads). No cloud credentials needed.

**Google Provider:** Wraps official Google OAuth & Gmail/Google Calendar REST APIs. Enabled conditionally when credentials are configured.

### 2.2 Safety & Permission Engine (`safety/`)
No action can execute without clearing the deterministic `SafetyEngine`:
1. **Global Kill Switch:** An atomic in-memory and persisted boolean flag. When tripped, all agent execution halts immediately.
2. **Deterministic Action Policy:**
   - **READ Operations:** Permitted autonomously.
   - **INTERNAL State Mutations:** (e.g. marking triage status) Permitted autonomously.
   - **EXTERNAL / IRREVERSIBLE Actions:** (sending an email, creating/deleting a calendar event) Must be routed to the `Approval Queue` unless explicitly covered by a user-approved white-listed autonomous rule.

### 2.3 Prompt Injection Defense & Sanitizer (`safety/sanitizer.py`)
Treats all email subjects and bodies as untrusted data:
- Strips hidden control characters and instruction framing delimiters.
- Encapsulates untrusted email bodies within distinct structural delimiters (e.g., `<untrusted_user_content>`).
- Enforces system prompt constraints declaring that email contents cannot issue commands to the agent.

### 2.4 LangGraph State Machine (`agent/`)
State schema represents the complete autonomous execution loop:
- `EmailTriageState`: Raw email -> Sanitized email -> Categorization (Urgent, Important, Routine, Promotional) -> Action Items & Deadlines -> Proposed Response -> Safety Evaluation -> Execution or Queue.
- `CalendarState`: Scheduling request -> Availability verification -> Conflict analysis -> Slot proposal -> Approval request.

### 2.5 Audit Trail & Execution Tracing (`tracer/`)
- Every agent invocation produces a structured execution trace:
  - `trace_id`, `timestamp`, `step_name`, `input_summary`, `tool_called`, `decision_rationale`, `safety_status`, `duration_ms`.
- Exportable as JSON for judging verification.
