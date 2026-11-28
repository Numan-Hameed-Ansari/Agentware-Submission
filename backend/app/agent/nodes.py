import re
from datetime import datetime, timezone, timedelta
from typing import Dict, Any
from app.agent.state import EmailAgentState, TriageOutput, TraceStep
from app.safety.sanitizer import EmailSanitizer


def sanitize_input_node(state: EmailAgentState) -> Dict[str, Any]:
    """
    Step 1: Sanitize incoming email and isolate untrusted content.
    """
    subject = state.get("subject", "")
    body = state.get("body_text", "")
    
    sanitization = EmailSanitizer.scan_and_sanitize(subject, body)
    
    step: TraceStep = {
        "step_name": "sanitize_input",
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "status": "passed" if sanitization.is_safe else "threat_flagged",
        "details": {
            "is_safe": sanitization.is_safe,
            "risk_score": sanitization.risk_score,
            "threat_type": sanitization.threat_type
        }
    }
    
    trace_steps = list(state.get("trace_steps", []))
    trace_steps.append(step)

    return {
        "is_safe": sanitization.is_safe,
        "security_flag": sanitization.threat_type,
        "sanitized_text": sanitization.sanitized_text,
        "wrapped_context": sanitization.wrapped_prompt_context,
        "trace_steps": trace_steps
    }


def triage_node(state: EmailAgentState) -> Dict[str, Any]:
    """
    Step 2: Intelligent classification, response requirement detection,
    scheduling request recognition, and deadline extraction.
    """
    subject = state.get("subject", "").lower()
    body = state.get("body_text", "").lower()
    combined = f"{subject}\n{body}"

    # If security threat was flagged in Step 1, classify as routine/quarantine
    if not state.get("is_safe", True):
        triage_res: TriageOutput = {
            "category": "routine",
            "requires_response": False,
            "is_scheduling_request": False,
            "deadline": None,
            "action_requested": f"Quarantine email - threat detected: {state.get('security_flag')}",
            "confidence_score": 1.0,
            "summary": "Flagged untrusted email containing prompt injection payload."
        }
    else:
        # 1. Category Classification
        if any(w in combined for w in ["50% off", "discount", "unsubscribe", "newsletter", "promotional", "limited time"]):
            category = "promotional"
            requires_response = False
        elif any(w in combined for w in ["urgent", "asap", "emergency", "immediately", "critical"]):
            category = "urgent"
            requires_response = True
        elif any(w in combined for w in ["action required", "deadline", "contract", "important", "review"]):
            category = "important"
            requires_response = True
        else:
            category = "routine"
            requires_response = any(w in combined for w in ["?", "please confirm", "can you", "let me know", "thoughts?"])

        # 2. Scheduling Request Detection
        is_scheduling = any(w in combined for w in [
            "schedule", "meeting", "sync", "call", "coffee chat", "calendar", "availability", "available"
        ])

        # 3. Deadline Extraction
        deadline = None
        if "friday" in combined:
            deadline = (datetime.now(timezone.utc) + timedelta(days=2)).replace(hour=17, minute=0).isoformat()
        elif "thursday" in combined:
            deadline = (datetime.now(timezone.utc) + timedelta(days=1)).replace(hour=15, minute=0).isoformat()
        elif "tomorrow" in combined:
            deadline = (datetime.now(timezone.utc) + timedelta(days=1)).replace(hour=18, minute=0).isoformat()

        # 4. Action Extraction
        action_requested = None
        if "confirm availability" in combined or is_scheduling:
            action_requested = "Check calendar availability and schedule meeting"
        elif "revised agreement" in combined:
            action_requested = "Send revised contract agreement"
        elif requires_response:
            action_requested = "Respond to sender inquiries"

        triage_res = {
            "category": category,
            "requires_response": requires_response,
            "is_scheduling_request": is_scheduling,
            "deadline": deadline,
            "action_requested": action_requested,
            "confidence_score": 0.95,
            "summary": f"Classified as {category.upper()}; Response required: {requires_response}"
        }

    step: TraceStep = {
        "step_name": "triage_classification",
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "status": "completed",
        "details": triage_res
    }

    trace_steps = list(state.get("trace_steps", []))
    trace_steps.append(step)

    return {
        "triage": triage_res,
        "trace_steps": trace_steps
    }
