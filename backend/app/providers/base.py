from abc import ABC, abstractmethod
from typing import List, Optional, Dict, Any
from datetime import datetime
from pydantic import BaseModel


class EmailMessage(BaseModel):
    id: str
    thread_id: str
    sender: str
    recipient: str
    subject: str
    body_text: str
    received_at: datetime
    is_read: bool = False
    labels: List[str] = []


class CalendarEvent(BaseModel):
    id: str
    title: str
    description: Optional[str] = None
    start_time: datetime
    end_time: datetime
    location: Optional[str] = None
    attendees: List[str] = []


class EmailProvider(ABC):
    @abstractmethod
    def list_emails(self, unread_only: bool = False, limit: int = 20) -> List[EmailMessage]:
        """Fetch list of emails."""
        pass

    @abstractmethod
    def get_email(self, email_id: str) -> Optional[EmailMessage]:
        """Fetch single email by ID."""
        pass

    @abstractmethod
    def send_email(self, to: str, subject: str, body: str, thread_id: Optional[str] = None) -> bool:
        """Send an email."""
        pass

    @abstractmethod
    def mark_as_read(self, email_id: str) -> bool:
        """Mark email as read."""
        pass


class CalendarProvider(ABC):
    @abstractmethod
    def list_events(self, start_time: datetime, end_time: datetime) -> List[CalendarEvent]:
        """Fetch calendar events in a time window."""
        pass

    @abstractmethod
    def check_availability(self, start_time: datetime, end_time: datetime) -> bool:
        """Return True if time slot is free."""
        pass

    @abstractmethod
    def create_event(
        self,
        title: str,
        start_time: datetime,
        end_time: datetime,
        attendees: List[str],
        description: Optional[str] = None,
        location: Optional[str] = None
    ) -> CalendarEvent:
        """Create a new calendar event."""
        pass
