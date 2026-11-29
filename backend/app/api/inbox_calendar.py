from typing import List, Optional, Dict, Any
from datetime import datetime, timezone
from pydantic import BaseModel
from fastapi import APIRouter, Depends, Query
from app.providers.base import EmailMessage, CalendarEvent
from app.providers.factory import get_email_provider, get_calendar_provider

router = APIRouter(tags=["Inbox & Calendar"])


class SendEmailRequest(BaseModel):
    recipient: str
    subject: str
    body_text: str
    reply_to_id: Optional[str] = None


class CreateEventRequest(BaseModel):
    title: str
    start_time: datetime
    end_time: datetime
    description: Optional[str] = None
    location: Optional[str] = None
    attendees: List[str] = []


@router.get("/inbox/emails", response_model=List[EmailMessage])
def get_emails(
    unread_only: bool = Query(default=False),
    limit: int = Query(default=20, le=50),
    provider=Depends(get_email_provider)
):
    return provider.list_emails(unread_only=unread_only, limit=limit)


@router.get("/inbox/emails/{email_id}", response_model=Optional[EmailMessage])
def get_email_details(
    email_id: str,
    provider=Depends(get_email_provider)
):
    return provider.get_email(email_id)


@router.post("/inbox/send", response_model=Dict[str, Any])
def send_email(
    payload: SendEmailRequest,
    provider=Depends(get_email_provider)
):
    msg_id = provider.send_email(
        recipient=payload.recipient,
        subject=payload.subject,
        body_text=payload.body_text,
        reply_to_id=payload.reply_to_id,
    )
    return {
        "status": "sent",
        "message_id": msg_id,
        "recipient": payload.recipient,
        "subject": payload.subject,
        "body_text": payload.body_text,
        "sent_at": datetime.now(timezone.utc).isoformat(),
    }


@router.get("/calendar/events", response_model=List[CalendarEvent])
def get_calendar_events(
    start_time: Optional[datetime] = None,
    end_time: Optional[datetime] = None,
    provider=Depends(get_calendar_provider)
):
    if not start_time:
        start_time = datetime.min.replace(tzinfo=timezone.utc)
    if not end_time:
        end_time = datetime.max.replace(tzinfo=timezone.utc)
    return provider.list_events(start_time, end_time)


@router.post("/calendar/events", response_model=CalendarEvent)
def create_calendar_event(
    payload: CreateEventRequest,
    provider=Depends(get_calendar_provider)
):
    return provider.create_event(
        title=payload.title,
        start_time=payload.start_time,
        end_time=payload.end_time,
        description=payload.description,
        location=payload.location,
        attendees=payload.attendees,
    )
