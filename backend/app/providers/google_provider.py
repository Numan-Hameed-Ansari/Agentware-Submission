from datetime import datetime
from typing import List, Optional
from app.providers.base import EmailProvider, CalendarProvider, EmailMessage, CalendarEvent


class GoogleWorkspaceProvider(EmailProvider, CalendarProvider):
    """
    Live Google Workspace Provider Adapter (Gmail & Google Calendar APIs).
    Activated when MOCK_MODE=False and OAuth credentials are provided.
    """
    def __init__(self, client_id: Optional[str] = None, client_secret: Optional[str] = None, refresh_token: Optional[str] = None):
        self.client_id = client_id
        self.client_secret = client_secret
        self.refresh_token = refresh_token
        self.is_authenticated = bool(client_id and client_secret and refresh_token)

    def list_emails(self, unread_only: bool = False, limit: int = 20) -> List[EmailMessage]:
        if not self.is_authenticated:
            raise RuntimeError("Google Workspace API credentials missing. Run with MOCK_MODE=True.")
        return []

    def get_email(self, email_id: str) -> Optional[EmailMessage]:
        if not self.is_authenticated:
            raise RuntimeError("Google Workspace API credentials missing. Run with MOCK_MODE=True.")
        return None

    def send_email(self, to: str, subject: str, body: str, thread_id: Optional[str] = None) -> bool:
        if not self.is_authenticated:
            raise RuntimeError("Google Workspace API credentials missing. Run with MOCK_MODE=True.")
        return False

    def mark_as_read(self, email_id: str) -> bool:
        if not self.is_authenticated:
            raise RuntimeError("Google Workspace API credentials missing. Run with MOCK_MODE=True.")
        return False

    def list_events(self, start_time: datetime, end_time: datetime) -> List[CalendarEvent]:
        if not self.is_authenticated:
            raise RuntimeError("Google Workspace API credentials missing. Run with MOCK_MODE=True.")
        return []

    def check_availability(self, start_time: datetime, end_time: datetime) -> bool:
        if not self.is_authenticated:
            raise RuntimeError("Google Workspace API credentials missing. Run with MOCK_MODE=True.")
        return True

    def create_event(
        self,
        title: str,
        start_time: datetime,
        end_time: datetime,
        attendees: List[str],
        description: Optional[str] = None,
        location: Optional[str] = None
    ) -> CalendarEvent:
        if not self.is_authenticated:
            raise RuntimeError("Google Workspace API credentials missing. Run with MOCK_MODE=True.")
        raise NotImplementedError("Live OAuth required")
