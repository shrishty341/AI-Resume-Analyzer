from pathlib import Path
from uuid import uuid4

from fastapi import UploadFile
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.models.resume import Resume
from app.models.user import User
from app.services.file_parser import SUPPORTED_EXTENSIONS, extract_text


def _ensure_dir(path_str: str) -> Path:
    path = Path(path_str)
    path.mkdir(parents=True, exist_ok=True)
    return path


async def upload_resume(db: Session, user: User, file: UploadFile, job_title: str | None = None) -> Resume:
    extension = Path(file.filename or "").suffix.lower()
    if extension not in SUPPORTED_EXTENSIONS:
        raise ValueError("Only PDF and DOCX resumes are supported")

    content = await file.read()
    size_mb = len(content) / (1024 * 1024)
    if size_mb > settings.max_file_size_mb:
        raise ValueError(f"File size exceeds {settings.max_file_size_mb} MB limit")

    upload_dir = _ensure_dir(settings.upload_dir)
    stored_filename = f"{uuid4().hex}{extension}"
    target_path = upload_dir / stored_filename
    with target_path.open("wb") as destination:
        destination.write(content)

    extracted_text = extract_text(target_path)
    if not extracted_text.strip():
        target_path.unlink(missing_ok=True)
        raise ValueError("Could not extract readable text from the uploaded resume")

    resume = Resume(
        user_id=user.id,
        original_filename=file.filename or stored_filename,
        stored_filename=stored_filename,
        file_path=str(target_path),
        file_type=extension.replace(".", "").upper(),
        job_title=job_title,
        extracted_text=extracted_text,
    )
    db.add(resume)
    db.commit()
    db.refresh(resume)
    return resume


def list_user_resumes(db: Session, user_id: int) -> list[Resume]:
    return db.scalars(select(Resume).where(Resume.user_id == user_id).order_by(Resume.created_at.desc())).all()


def get_resume_by_id(db: Session, resume_id: int, user: User) -> Resume | None:
    query = select(Resume).where(Resume.id == resume_id)
    if user.role != "admin":
        query = query.where(Resume.user_id == user.id)
    return db.scalar(query)

