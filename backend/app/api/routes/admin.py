from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.analysis_result import AnalysisResult
from app.models.resume import Resume
from app.models.user import User
from app.schemas.admin import AdminAnalytics, AdminUserRead
from app.utils.deps import require_admin


router = APIRouter()


@router.get("/users", response_model=list[AdminUserRead])
def list_users(db: Session = Depends(get_db), current_user=Depends(require_admin)) -> list[AdminUserRead]:
    users = db.scalars(select(User).order_by(User.created_at.desc())).all()
    return [AdminUserRead.model_validate(user) for user in users]


@router.get("/analytics", response_model=AdminAnalytics)
def analytics(db: Session = Depends(get_db), current_user=Depends(require_admin)) -> AdminAnalytics:
    total_users = db.scalar(select(func.count()).select_from(User)) or 0
    total_resumes = db.scalar(select(func.count()).select_from(Resume)) or 0
    total_analyses = db.scalar(select(func.count()).select_from(AnalysisResult)) or 0
    avg_score = db.scalar(select(func.avg(AnalysisResult.resume_score))) or 0
    return AdminAnalytics(
        total_users=total_users,
        total_resumes=total_resumes,
        total_analyses=total_analyses,
        average_resume_score=round(float(avg_score), 2),
    )

