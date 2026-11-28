from typing import List, Optional, Dict, Any, TypedDict
from datetime import datetime


class TriageOutput(TypedDict, total=False):
    category: str  # urgent, important, routine, promotional
    requires_response: bool
    is_scheduling_request: bool
    deadline: Optional[str]
    action_requested: Optional[str]
    confidence_score: float
    summary: str


class TraceStep(TypedDict):
    step_name: str
    timestamp: str
    status: str
    details: Dict[str, Any]


class EmailAgentState(TypedDict, total=False):
    # Input data
    email_id: str
    thread_id: str
    sender: str
    recipient: str
    subject: str
    body_text: str
    received_at: str

    # Security & Sanitization
    is_safe: bool
    security_flag: Optional[str]
    sanitized_text: str
    wrapped_context: str

    # Analysis Results
    triage: TriageOutput

    # Actions & Outcomes
    proposed_reply: Optional[str]
    proposed_calendar_action: Optional[Dict[str, Any]]
    approval_queue_id: Optional[str]
    action_status: str

    # Execution Trace
    trace_steps: List[TraceStep]
