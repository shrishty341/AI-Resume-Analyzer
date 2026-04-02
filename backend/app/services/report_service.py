from pathlib import Path

from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.models.analysis_result import AnalysisResult
from app.models.user import User


def build_pdf_report(db: Session, analysis_id: int, user: User) -> str | None:
    query = select(AnalysisResult).where(AnalysisResult.id == analysis_id)
    if user.role != "admin":
        query = query.where(AnalysisResult.user_id == user.id)
    analysis = db.scalar(query)
    if not analysis:
        return None

    report_dir = Path(settings.report_dir)
    report_dir.mkdir(parents=True, exist_ok=True)
    file_path = report_dir / f"analysis-{analysis.id}.pdf"

    report = canvas.Canvas(str(file_path), pagesize=letter)
    text = report.beginText(40, 760)
    lines = [
        "AI Resume Analyzer Report",
        f"Analysis ID: {analysis.id}",
        f"Resume Score: {analysis.resume_score}",
        f"Match Percentage: {analysis.match_percentage}",
        f"Skills: {', '.join(analysis.extracted_skills)}",
        f"Missing Skills: {', '.join(analysis.missing_skills)}",
        "Improvements:",
        *[f"- {item}" for item in analysis.improvements],
    ]
    for line in lines:
        text.textLine(line[:110])
    report.drawText(text)
    report.save()
    return f"/reports/{file_path.name}"
