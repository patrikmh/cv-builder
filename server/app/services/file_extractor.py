"""File extractor — extracts text from PDF and DOCX files."""

from __future__ import annotations
import io
import logging
from dataclasses import dataclass

logger = logging.getLogger(__name__)


@dataclass
class ExtractResult:
    filename: str
    text: str
    pages: int
    success: bool
    error: str | None = None


async def extract_pdf(content: bytes, filename: str = "upload.pdf") -> ExtractResult:
    """Extract text from a PDF file."""
    try:
        import pdfplumber
    except ImportError:
        return ExtractResult(filename=filename, text="", pages=0, success=False, error="pdfplumber not installed")

    try:
        text_parts: list[str] = []
        page_count = 0

        with pdfplumber.open(io.BytesIO(content)) as pdf:
            page_count = len(pdf.pages)
            for page in pdf.pages:
                page_text = page.extract_text()
                if page_text:
                    text_parts.append(page_text)

        full_text = "\n\n".join(text_parts)
        return ExtractResult(
            filename=filename,
            text=full_text[:20000],
            pages=page_count,
            success=True,
        )

    except Exception as e:
        logger.error(f"PDF extraction failed for {filename}: {e}")
        return ExtractResult(
            filename=filename, text="", pages=0,
            success=False, error=str(e),
        )


async def extract_docx(content: bytes, filename: str = "upload.docx") -> ExtractResult:
    """Extract text from a DOCX file."""
    try:
        from docx import Document
    except ImportError:
        return ExtractResult(filename=filename, text="", pages=0, success=False, error="python-docx not installed")

    try:
        doc = Document(io.BytesIO(content))
        text_parts: list[str] = []

        # Extract paragraphs
        for para in doc.paragraphs:
            if para.text.strip():
                text_parts.append(para.text.strip())

        # Extract tables
        for table in doc.tables:
            for row in table.rows:
                cells = [cell.text.strip() for cell in row.cells if cell.text.strip()]
                if cells:
                    text_parts.append(" | ".join(cells))

        full_text = "\n".join(text_parts)
        # Estimate pages (~3000 chars per page)
        page_count = max(1, len(full_text) // 3000)

        return ExtractResult(
            filename=filename,
            text=full_text[:20000],
            pages=page_count,
            success=True,
        )

    except Exception as e:
        logger.error(f"DOCX extraction failed for {filename}: {e}")
        return ExtractResult(
            filename=filename, text="", pages=0,
            success=False, error=str(e),
        )


async def extract_file(content: bytes, filename: str) -> ExtractResult:
    """Auto-detect file type and extract text."""
    ext = filename.lower().rsplit(".", 1)[-1] if "." in filename else ""

    if ext == "pdf":
        return await extract_pdf(content, filename)
    elif ext in ("docx", "doc"):
        return await extract_docx(content, filename)
    elif ext in ("txt", "md", "text", "rtf"):
        try:
            text = content.decode("utf-8", errors="replace")
            return ExtractResult(filename=filename, text=text[:20000], pages=max(1, len(text) // 3000), success=True)
        except Exception as e:
            return ExtractResult(filename=filename, text="", pages=0, success=False, error=str(e))
    else:
        return ExtractResult(
            filename=filename, text="", pages=0,
            success=False, error=f"Unsupported file type: .{ext}",
        )


def format_extract_result(result: ExtractResult) -> str:
    """Format an ExtractResult into readable text for the LLM."""
    if not result.success:
        return f"Failed to extract {result.filename}: {result.error}"

    parts = [f"## Extracted from: {result.filename}"]
    parts.append(f"Pages: {result.pages}")
    parts.append("### Content:")
    parts.append(result.text)
    return "\n".join(parts)
