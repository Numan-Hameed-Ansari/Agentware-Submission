# MAINALYZER Agent Specification (`AGENT.md`)

## 1. Agent Identity & Mission

**Name:** MAINALYZER  
**Hackathon Track:** T1 - Inbox & Calendar  
**Mission:** An autonomous agent that triages incoming email, manages user schedules, drafts responses, flags commitments, and executes safe operations unattended while strictly routing sensitive actions to a human approval queue.

---

## 2. Model & Framework Configuration

- **Framework:** LangGraph (StateGraph) for deterministic multi-step state management.
- **Primary LLM:** Configurable via environment variables (`LLM_PROVIDER`: `gemini`, `openai`, or `anthropic`).
- **Default Hackathon Setup:** Google Gemini API (`gemini-2.5-flash` or configurable equivalent) with fallback to deterministic local mock reasoning when API keys are absent.
- **Zero-Credential Default:** Fully functional in offline Mock Mode without requiring external API keys.

---

## 3. Tool Specifications

The agent orchestrates the following strictly-typed tools:

1. `fetch_unread_emails()`: Retrieves unprocessed emails from the email provider.
2. `parse_and_sanitize_email(email_id)`: Extracts content, cleans formatting, and isolates untrusted data.
3. `classify_email(email_metadata, content)`: Categorizes message (`urgent`, `important`, `routine`, `promotional`) and extracts requested deadlines.
4. `check_calendar_conflicts(start_time, end_time)`: Queries calendar availability.
5. `draft_email_reply(thread_id, context)`: Generates contextual response draft.
6. `request_human_approval(action_type, details)`: Submits external/sensitive actions to the safety queue.
7. `execute_safe_action(action_id)`: Executes pre-cleared, low-risk actions (e.g. tagging, internal categorization).

---

## 4. LangGraph Workflow Graph

```
[Start]
   │
   ▼
[Fetch & Sanitize Node] ──(Untrusted input sanitized & flagged)
   │
   ▼
[Triage Node] ────────────(Extract priority, intent & deadline)
   │
   ├─► Routine/Promotional ──► [Auto-Archive / Tag Node] ──► [Log Trace]
   │
   ├─► Scheduling Request ──► [Calendar Availability Node]
   │                               │
   │                               ▼
   │                         [Draft Booking & Slot Proposal]
   │                               │
   │                               ▼
   └─► Requires Reply ───────► [Draft Reply Node]
                                   │
                                   ▼
                           [Safety Policy Node]
                             │             │
                    (Low Risk / Whitelist) (High Risk / External)
                             │             │
                             ▼             ▼
                    [Auto-Execute]    [Queue for Human Approval]
                             │             │
                             └──────┬──────┘
                                    ▼
                             [Trace Recorder]
                                    │
                                    ▼
                                  [End]
```

---

## 5. Autonomy Guarantee

MAINALYZER is built to run in background loops without manual operator prodding. It self-evaluates email priority, determines whether responses are warranted, calculates meeting conflict solutions, and leaves an unambiguous execution trace proving its autonomous steps.
