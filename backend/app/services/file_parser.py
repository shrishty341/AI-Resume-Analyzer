from pathlib import Path

import docx
import fitz


SUPPORTED_EXTENSIONS = {".pdf", ".docx"}


def extract_text(file_path: Path) -> str:
    if file_path.suffix.lower() == ".pdf":
        return _extract_pdf(file_path)
    if file_path.suffix.lower() == ".docx":
        return _extract_docx(file_path)
    raise ValueError("Unsupported file format")


def _extract_pdf(file_path: Path) -> str:
    text_segments: list[str] = []
    with fitz.open(file_path) as document:
        for page in document:
            text_segments.append(page.get_text("text"))
    return "\n".join(segment.strip() for segment in text_segments if segment.strip())


def _extract_docx(file_path: Path) -> str:
    document = docx.Document(file_path)
    return "\n".join(paragraph.text.strip() for paragraph in document.paragraphs if paragraph.text.strip())

