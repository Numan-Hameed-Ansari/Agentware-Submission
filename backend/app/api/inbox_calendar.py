from typing import List, Optional
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, Query
from app.providers.base import EmailMessage, CalendarEvent
from app.providers.factory import get_email_provider, get_calendar_provider

router = APIRouter(tags=["Inbox & Calendar"])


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
