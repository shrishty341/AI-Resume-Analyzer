from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr


class AdminUserRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    email: EmailStr
    full_name: str
    role: str
    is_active: bool
    created_at: datetime


class AdminAnalytics(BaseModel):
    total_users: int
    total_resumes: int
    total_analyses: int
    average_resume_score: float
