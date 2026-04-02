from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.schemas.analysis import AnalysisRequest, AnalysisResponse, ReportResponse
from app.services.analysis_service import analyze_resume_for_job, get_analysis_history
from app.services.report_service import build_pdf_report
from app.utils.deps import get_current_user


router = APIRouter()


@router.post("/", response_model=AnalysisResponse)
def analyze(payload: AnalysisRequest, db: Session = Depends(get_db), current_user=Depends(get_current_user)) -> AnalysisResponse:
    try:
        result = analyze_resume_for_job(db=db, user=current_user, payload=payload)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc
    return AnalysisResponse.model_validate(result)


@router.get("/history", response_model=list[AnalysisResponse])
def history(db: Session = Depends(get_db), current_user=Depends(get_current_user)) -> list[AnalysisResponse]:
    return [AnalysisResponse.model_validate(item) for item in get_analysis_history(db, current_user.id)]


@router.get("/{analysis_id}/report", response_model=ReportResponse)
def report(analysis_id: int, db: Session = Depends(get_db), current_user=Depends(get_current_user)) -> ReportResponse:
    path = build_pdf_report(db, analysis_id, current_user)
    if not path:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Analysis not found")
    return ReportResponse(download_path=path)

