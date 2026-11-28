# MAINALYZER API Contracts

All endpoints return JSON responses. Errors use standardized schemas with explicit status codes.

Base URL: `/api/v1`

---

## 1. System & Safety Endpoints

### `GET /api/v1/system/status`
Returns agent health, active configuration, mock mode status, and safety states.
- **Response `200 OK`**:
```json
{
  "status": "healthy",
  "version": "0.1.0",
  "mock_mode": true,
  "kill_switch_active": false,
  "active_provider": "mock",
  "pending_approvals_count": 2
}
```

### `POST /api/v1/system/kill-switch`
Toggles or engages the emergency safety kill switch.
- **Request Body**:
```json
{
  "active": true,
  "reason": "Operator manual override"
}
```
- **Response `200 OK`**:
```json
{
  "kill_switch_active": true,
  "timestamp": "2026-11-28T02:00:00Z"
}
```

---

## 2. Inbox & Triage Endpoints

### `GET /api/v1/inbox/emails`
Fetches emails with triage annotations and detected priorities.
- **Query Params**: `limit` (default 20), `category` (optional: `urgent`, `important`, `routine`, `promotional`)
- **Response `200 OK`**:
```json
[
  {
    "id": "email_101",
    "thread_id": "thread_501",
    "sender": "alice@partner.com",
    "subject": "Urgent: Q1 Partnership Review Reschedule",
    "snippet": "Can we move our meeting to Thursday 3 PM?",
    "received_at": "2026-11-28T01:15:00Z",
    "category": "urgent",
    "requires_response": true,
    "deadline": "2026-11-29T17:00:00Z",
    "action_requested": "Reschedule meeting to Thursday 3 PM"
  }
]
```

### `POST /api/v1/inbox/triage/run`
Triggers an autonomous triage cycle over pending unread emails.
- **Response `202 Accepted`**:
```json
{
  "run_id": "run_9823",
  "status": "started",
  "emails_queued": 5
}
```

---

## 3. Approval Queue Endpoints

### `GET /api/v1/approvals`
Lists pending actions requiring human review.
- **Response `200 OK`**:
```json
[
  {
    "approval_id": "appr_001",
    "action_type": "send_email_reply",
    "risk_level": "medium",
    "created_at": "2026-11-28T01:20:00Z",
    "payload": {
      "recipient": "alice@partner.com",
      "subject": "Re: Urgent: Q1 Partnership Review Reschedule",
      "proposed_body": "Hi Alice, Thursday at 3 PM works well. I have placed it on our calendar."
    },
    "reason": "Policy requires human confirmation for external meeting agreements."
  }
]
```

### `POST /api/v1/approvals/{approval_id}/action`
Approve or reject a queued action.
- **Request Body**:
```json
{
  "decision": "approve", // or "reject"
  "edited_payload": null // optional edited content
}
```
- **Response `200 OK`**:
```json
{
  "approval_id": "appr_001",
  "status": "executed",
  "audit_log_id": "audit_4410"
}
```

---

## 4. Calendar Endpoints

### `GET /api/v1/calendar/events`
Fetch upcoming calendar events for a designated date range.
- **Response `200 OK`**:
```json
[
  {
    "event_id": "evt_301",
    "title": "Weekly Team Sync",
    "start_time": "2026-11-28T10:00:00Z",
    "end_time": "2026-11-28T10:30:00Z",
    "attendees": ["me@company.com", "bob@company.com"]
  }
]
```

---

## 5. Daily Digest & Traces

### `GET /api/v1/digest/today`
Returns the executive briefing and pending reminders.

### `GET /api/v1/traces/{run_id}`
Returns the structured execution trace for an autonomous agent run.
