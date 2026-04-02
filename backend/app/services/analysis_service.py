import math
import re
from collections import Counter

from openai import OpenAI
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.models.analysis_result import AnalysisResult
from app.models.job_description import JobDescription
from app.models.resume import Resume
from app.models.user import User
from app.schemas.analysis import AnalysisRequest


KNOWN_SKILLS = {
    "python",
    "fastapi",
    "django",
    "flask",
    "react",
    "next.js",
    "nextjs",
    "tailwind",
    "postgresql",
    "docker",
    "aws",
    "azure",
    "gcp",
    "sql",
    "javascript",
    "typescript",
    "machine learning",
    "nlp",
    "openai",
    "spacy",
    "nltk",
    "git",
    "rest",
    "jwt",
    "redis",
    "kubernetes",
}


def _normalize_text(text: str) -> str:
    return re.sub(r"\s+", " ", text.lower()).strip()


def _tokenize(text: str) -> list[str]:
    return re.findall(r"[a-zA-Z][a-zA-Z\.\+\#-]{1,}", _normalize_text(text))


def _extract_skills(text: str) -> list[str]:
    normalized = _normalize_text(text)
    hits = {skill for skill in KNOWN_SKILLS if skill in normalized}
    return sorted(hits)


def _extract_section(text: str, headers: list[str]) -> str:
    lines = [line.strip() for line in text.splitlines() if line.strip()]
    capture: list[str] = []
    active = False
    for line in lines:
        lower = line.lower()
        if any(header in lower for header in headers):
            active = True
            continue
        if active and len(line.split()) <= 4 and line.isupper():
            break
        if active:
            capture.append(line)
            if len(" ".join(capture)) > 300:
                break
    return " ".join(capture)[:300] or "Not clearly identified."


def _keyword_overlap(resume_text: str, job_text: str) -> tuple[list[str], list[str], float]:
    resume_tokens = Counter(_tokenize(resume_text))
    job_tokens = Counter(_tokenize(job_text))
    stopwords = {"with", "from", "that", "have", "your", "will", "this", "their", "about", "into", "using"}
    job_keywords = {token for token in job_tokens if token not in stopwords and len(token) > 2}
    matched = sorted(token for token in job_keywords if token in resume_tokens)
    missing = sorted(token for token in job_keywords if token not in resume_tokens)
    match_percentage = round((len(matched) / max(len(job_keywords), 1)) * 100, 2)
    return matched[:20], missing[:20], match_percentage


def _score_resume(match_percentage: float, skills_found: list[str], missing_skills: list[str], resume_text: str) -> int:
    length_bonus = min(len(resume_text.split()) / 6, 20)
    skill_bonus = min(len(skills_found) * 4, 20)
    penalty = min(len(missing_skills) * 2.5, 25)
    score = 45 + (match_percentage * 0.35) + length_bonus + skill_bonus - penalty
    return max(0, min(100, math.floor(score)))


def _suggest_improvements(missing_skills: list[str], score: int, resume_text: str) -> list[str]:
    suggestions: list[str] = []
    if missing_skills:
        suggestions.append(f"Add evidence for these missing skills: {', '.join(missing_skills[:6])}.")
    if "project" not in resume_text.lower():
        suggestions.append("Include a dedicated projects section with measurable outcomes and technologies used.")
    if "%" not in resume_text and "improved" not in resume_text.lower():
        suggestions.append("Quantify impact with metrics such as revenue, latency, accuracy, or time saved.")
    if score < 75:
        suggestions.append("Tailor your summary to mirror the job description keywords more directly.")
    if not suggestions:
        suggestions.append("Resume is well aligned; focus on stronger achievement bullets for seniority signaling.")
    return suggestions


def _strengths(match_percentage: float, extracted_skills: list[str], resume_text: str) -> list[str]:
    strengths = []
    if match_percentage >= 70:
        strengths.append("Strong overlap with the target role's keywords and required competencies.")
    if len(extracted_skills) >= 5:
        strengths.append("Broad technical coverage across multiple relevant tools and platforms.")
    if any(word in resume_text.lower() for word in ["led", "owned", "launched", "designed"]):
        strengths.append("Clear ownership language signals leadership and execution experience.")
    return strengths or ["Solid baseline resume with readable structure and relevant domain terminology."]


def _openai_feedback(resume_text: str, job_text: str, missing_skills: list[str]) -> str | None:
    if not settings.openai_api_key:
        return None
    client = OpenAI(api_key=settings.openai_api_key)
    prompt = (
        "You are a resume coach. Provide a concise paragraph of feedback for improving this resume "
        f"for the job description. Missing skills: {', '.join(missing_skills[:8]) or 'none'}.\n\n"
        f"Resume:\n{resume_text[:2500]}\n\nJob Description:\n{job_text[:2000]}"
    )
    response = client.responses.create(model=settings.openai_model, input=prompt)
    return response.output_text.strip()


def analyze_resume_for_job(db: Session, user: User, payload: AnalysisRequest) -> AnalysisResult:
    resume = db.scalar(select(Resume).where(Resume.id == payload.resume_id, Resume.user_id == user.id))
    if not resume:
        raise ValueError("Resume not found")

    extracted_skills = _extract_skills(resume.extracted_text)
    job_skills = _extract_skills(payload.job_description)
    keyword_hits, missing_keywords, match_percentage = _keyword_overlap(resume.extracted_text, payload.job_description)
    missing_skills = sorted(set(job_skills) - set(extracted_skills))
    resume_score = _score_resume(match_percentage, extracted_skills, missing_skills, resume.extracted_text)
    improvements = _suggest_improvements(missing_skills or missing_keywords[:6], resume_score, resume.extracted_text)
    strengths = _strengths(match_percentage, extracted_skills, resume.extracted_text)

    job_description = JobDescription(
        user_id=user.id,
        title=payload.job_title,
        company=payload.company,
        description_text=payload.job_description,
    )
    db.add(job_description)
    db.flush()

    analysis = AnalysisResult(
        user_id=user.id,
        resume_id=resume.id,
        job_description_id=job_description.id,
        match_percentage=match_percentage,
        resume_score=resume_score,
        extracted_skills=extracted_skills,
        missing_skills=missing_skills or missing_keywords[:10],
        strengths=strengths,
        improvements=improvements,
        keyword_hits=keyword_hits,
        experience_summary=_extract_section(resume.extracted_text, ["experience", "work history", "employment"]),
        education_summary=_extract_section(resume.extracted_text, ["education", "academic"]),
        project_summary=_extract_section(resume.extracted_text, ["projects", "project"]),
        ai_feedback=_openai_feedback(resume.extracted_text, payload.job_description, missing_skills or missing_keywords),
    )
    db.add(analysis)
    db.commit()
    db.refresh(analysis)
    return analysis


def get_analysis_history(db: Session, user_id: int) -> list[AnalysisResult]:
    return db.scalars(
        select(AnalysisResult).where(AnalysisResult.user_id == user_id).order_by(AnalysisResult.created_at.desc())
    ).all()

