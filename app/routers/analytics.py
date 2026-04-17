from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.models.user import User
from app.schemas.analytics import AnalyticsMetrics
from app.routers.auth import get_current_user
from app.services.analytics import calculate_metrics

router = APIRouter(prefix="/api/analytics", tags=["Analytics"])

@router.get("/metrics", response_model=AnalyticsMetrics)
def get_analytics_metrics(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return calculate_metrics(db, current_user.id)
