from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class AnalysisRequest(BaseModel):
    resume_id: int
    job_title: str = Field(min_length=2, max_length=255)
    company: str | None = Field(default=None, max_length=255)
    job_description: str = Field(min_length=30)


class AnalysisResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    resume_id: int
    job_description_id: int
    match_percentage: float
    resume_score: int
    extracted_skills: list[str]
    missing_skills: list[str]
    strengths: list[str]
    improvements: list[str]
    keyword_hits: list[str]
    experience_summary: str
    education_summary: str
    project_summary: str
    ai_feedback: str | None
    created_at: datetime


class ReportResponse(BaseModel):
    download_path: str

