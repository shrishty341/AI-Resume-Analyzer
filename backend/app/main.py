from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app import models  # noqa: F401
from app.api.routes import admin, analysis, auth, resumes
from app.core.config import settings
from app.db.base import Base
from app.db.session import engine
from app.services.bootstrap import ensure_admin_user

app = FastAPI(
    title=settings.app_name,
    version="1.0.0",
    description="Production-ready API for AI-powered resume analysis.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def on_startup() -> None:
    Base.metadata.create_all(bind=engine)
    ensure_admin_user()


@app.get("/health")
def healthcheck() -> dict[str, str]:
    return {"status": "ok"}


app.include_router(auth.router, prefix="/api/auth", tags=["Auth"])
app.include_router(resumes.router, prefix="/api/resumes", tags=["Resumes"])
app.include_router(analysis.router, prefix="/api/analysis", tags=["Analysis"])
app.include_router(admin.router, prefix="/api/admin", tags=["Admin"])
app.mount("/reports", StaticFiles(directory=settings.report_dir), name="reports")
app.mount("/uploads", StaticFiles(directory=settings.upload_dir), name="uploads")
