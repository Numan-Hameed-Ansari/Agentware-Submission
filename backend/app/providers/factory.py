from app.config import settings
from app.providers.base import EmailProvider, CalendarProvider
from app.providers.mock_provider import MockEmailProvider, MockCalendarProvider
from app.providers.google_provider import GoogleWorkspaceProvider

_mock_email_provider: MockEmailProvider = MockEmailProvider()
_mock_calendar_provider: MockCalendarProvider = MockCalendarProvider()


def get_email_provider() -> EmailProvider:
    if settings.MOCK_MODE or not settings.GOOGLE_CLIENT_ID:
        return _mock_email_provider
    return GoogleWorkspaceProvider(
        client_id=settings.GOOGLE_CLIENT_ID,
        client_secret=settings.GOOGLE_CLIENT_SECRET,
        refresh_token=settings.GOOGLE_REFRESH_TOKEN
    )


def get_calendar_provider() -> CalendarProvider:
    if settings.MOCK_MODE or not settings.GOOGLE_CLIENT_ID:
        return _mock_calendar_provider
    return GoogleWorkspaceProvider(
        client_id=settings.GOOGLE_CLIENT_ID,
        client_secret=settings.GOOGLE_CLIENT_SECRET,
        refresh_token=settings.GOOGLE_REFRESH_TOKEN
    )
