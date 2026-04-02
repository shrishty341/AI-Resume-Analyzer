from sqlalchemy import select

from app.core.config import settings
from app.db.session import SessionLocal
from app.models.user import User
from app.schemas.auth import SignupRequest
from app.services.auth_service import register_user


def ensure_admin_user() -> None:
    db = SessionLocal()
    try:
        existing = db.scalar(select(User).where(User.email == settings.admin_email))
        if existing:
            return
        register_user(
            db,
            SignupRequest(
                email=settings.admin_email,
                full_name="Platform Admin",
                password=settings.admin_password,
            ),
            role="admin",
        )
    finally:
        db.close()

