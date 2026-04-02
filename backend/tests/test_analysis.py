from pathlib import Path


def _signup_and_login(client):
    client.post(
        "/api/auth/signup",
        json={"email": "analyst@example.com", "full_name": "Analyst User", "password": "Password@123"},
    )
    response = client.post(
        "/api/auth/login",
        json={"email": "analyst@example.com", "password": "Password@123"},
    )
    return response.json()["access_token"]


def test_upload_and_analyze_pdf_resume(client):
    token = _signup_and_login(client)
    sample_resume = Path("../sample_data/sample_resume.pdf")
    with sample_resume.open("rb") as file_handle:
        upload_response = client.post(
            "/api/resumes/upload",
            files={"file": ("sample_resume.pdf", file_handle, "application/pdf")},
            headers={"Authorization": f"Bearer {token}"},
        )
    assert upload_response.status_code == 201
    resume_id = upload_response.json()["id"]

    analysis_response = client.post(
        "/api/analysis/",
        json={
            "resume_id": resume_id,
            "job_title": "Backend Engineer",
            "company": "Acme",
            "job_description": (
                "We need a Python FastAPI engineer with PostgreSQL, Docker, JWT, NLP, and OpenAI experience. "
                "You will build REST APIs, deploy cloud workloads, and collaborate with React frontend teams."
            ),
        },
        headers={"Authorization": f"Bearer {token}"},
    )
    assert analysis_response.status_code == 200
    payload = analysis_response.json()
    assert payload["resume_score"] >= 0
    assert "python" in payload["extracted_skills"]
