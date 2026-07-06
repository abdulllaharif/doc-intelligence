"""Parse uploaded files (PDF / Word / Excel / Image) into plain text."""
from __future__ import annotations

from pathlib import Path

import pdfplumber
import pytesseract
from docx import Document as DocxDocument
from openpyxl import load_workbook
from PIL import Image


def _parse_pdf(path: Path) -> str:
    pages: list[str] = []
    with pdfplumber.open(path) as pdf:
        for page in pdf.pages:
            text = page.extract_text() or ""
            if text.strip():
                pages.append(text)
    return "\n\n".join(pages)


def _parse_docx(path: Path) -> str:
    doc = DocxDocument(str(path))
    parts: list[str] = [p.text for p in doc.paragraphs if p.text]

    # Pull table cell text too — common in invoices and contracts
    for table in doc.tables:
        for row in table.rows:
            row_text = " | ".join(cell.text.strip() for cell in row.cells)
            if row_text.strip():
                parts.append(row_text)

    return "\n".join(parts)


def _parse_xlsx(path: Path) -> str:
    wb = load_workbook(filename=str(path), data_only=True, read_only=True)
    chunks: list[str] = []
    for sheet in wb.worksheets:
        chunks.append(f"# Sheet: {sheet.title}")
        for row in sheet.iter_rows(values_only=True):
            cells = [str(c) if c is not None else "" for c in row]
            if any(cells):
                chunks.append("\t".join(cells))
    return "\n".join(chunks)


def _parse_image(path: Path) -> str:
    # Requires Tesseract installed on the host (see README)
    with Image.open(path) as img:
        return pytesseract.image_to_string(img)


_PARSERS = {
    "pdf": _parse_pdf,
    "word": _parse_docx,
    "excel": _parse_xlsx,
    "image": _parse_image,
}


def parse_file(file_path: str, file_type: str) -> str:
    """Dispatch to the right parser for this file_type. Returns raw text."""
    parser = _PARSERS.get(file_type)
    if parser is None:
        raise ValueError(f"No parser for file_type={file_type!r}")
    return parser(Path(file_path)).strip()
