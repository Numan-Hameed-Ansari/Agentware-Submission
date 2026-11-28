import uuid
import json
from enum import Enum
from typing import Dict, Any, Tuple
from sqlmodel import Session

from app.config import settings
from app.models import ApprovalQueueItem
from app.safety.audit import AuditLogger


class ActionRisk(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"


class ActionType(str, Enum):
    # Safe read / internal actions
    READ_EMAIL = "read_email"
    CLASSIFY_EMAIL = "classify_email"
    TAG_EMAIL = "tag_email"
    READ_CALENDAR = "read_calendar"
    
    # Sensitive / external actions requiring approval
    SEND_EMAIL_REPLY = "send_email_reply"
    CREATE_CALENDAR_EVENT = "create_calendar_event"
    MODIFY_CALENDAR_EVENT = "modify_calendar_event"
    DELETE_CALENDAR_EVENT = "delete_calendar_event"


class SafetyEngine:
    """
    Deterministic Safety & Permission Engine.
    Ensures that the LLM cannot bypass human approval or policy gates.
    """

    SAFE_ACTIONS = {
        ActionType.READ_EMAIL,
        ActionType.CLASSIFY_EMAIL,
        ActionType.TAG_EMAIL,
        ActionType.READ_CALENDAR,
    }

    SENSITIVE_ACTIONS = {
        ActionType.SEND_EMAIL_REPLY: ActionRisk.HIGH,
        ActionType.CREATE_CALENDAR_EVENT: ActionRisk.MEDIUM,
        ActionType.MODIFY_CALENDAR_EVENT: ActionRisk.HIGH,
        ActionType.DELETE_CALENDAR_EVENT: ActionRisk.CRITICAL,
    }

    @classmethod
    def evaluate_and_route(
        cls,
        session: Session,
        actor: str,
        action_type: str,
        payload: Dict[str, Any],
        reason: str = "Autonomous agent request"
    ) -> Tuple[bool, Optional[str], Optional[ApprovalQueueItem]]:
        """
        Evaluates an action request.
        Returns (allowed_to_execute_immediately, message, approval_item_if_queued).
        """
        # 1. Kill Switch Check - Highest Priority
        if settings.KILL_SWITCH_ACTIVE:
            AuditLogger.log(
                session=session,
                actor=actor,
                action_type=action_type,
                status="blocked",
                details={"reason": "Kill switch is active", "payload": payload}
            )
            return False, "Action blocked: Emergency Kill Switch is engaged.", None

        # 2. Check if action is safe for autonomous execution
        if action_type in cls.SAFE_ACTIONS:
            AuditLogger.log(
                session=session,
                actor=actor,
                action_type=action_type,
                status="success",
                details={"autonomous": True, "payload": payload}
            )
            return True, "Safe autonomous action permitted.", None

        # 3. Handle Sensitive Actions
        risk = cls.SENSITIVE_ACTIONS.get(action_type, ActionRisk.CRITICAL)

        # External communications or calendar changes require human approval
        approval_item = ApprovalQueueItem(
            id=str(uuid.uuid4()),
            action_type=action_type,
            risk_level=risk.value,
            payload_json=json.dumps(payload),
            reason=reason,
            status="pending"
        )
        session.add(approval_item)
        session.commit()
        session.refresh(approval_item)

        AuditLogger.log(
            session=session,
            actor=actor,
            action_type=action_type,
            target_id=approval_item.id,
            status="queued_for_approval",
            details={"risk_level": risk.value, "reason": reason}
        )

        return False, f"Action queued for human approval (Risk: {risk.value.upper()})", approval_item
