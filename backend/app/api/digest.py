from fastapi import APIRouter, Depends
from sqlmodel import Session
from app.database import get_session
from app.agent.digest import DailyDigestService, DigestResponse

router = APIRouter(prefix="/digest", tags=["Daily Digest"])


@router.get("/today", response_model=DigestResponse)
def get_daily_digest(session: Session = Depends(get_session)):
    return DailyDigestService.generate_digest(session)
