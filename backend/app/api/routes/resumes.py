from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.schemas.resume import ResumeListItem, ResumeRead
from app.services.resume_service import get_resume_by_id, list_user_resumes, upload_resume
from app.utils.deps import get_current_user


router = APIRouter()


@router.post("/upload", response_model=ResumeRead, status_code=status.HTTP_201_CREATED)
async def upload(
    file: UploadFile = File(...),
    job_title: str | None = Form(default=None),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
) -> ResumeRead:
    try:
        resume = await upload_resume(db=db, user=current_user, file=file, job_title=job_title)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc
    return ResumeRead.model_validate(resume)


@router.get("/", response_model=list[ResumeListItem])
def list_resumes(db: Session = Depends(get_db), current_user=Depends(get_current_user)) -> list[ResumeListItem]:
    return [ResumeListItem.model_validate(item) for item in list_user_resumes(db, current_user.id)]


@router.get("/{resume_id}", response_model=ResumeRead)
def get_resume(resume_id: int, db: Session = Depends(get_db), current_user=Depends(get_current_user)) -> ResumeRead:
    resume = get_resume_by_id(db, resume_id, current_user)
    if not resume:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Resume not found")
    return ResumeRead.model_validate(resume)

