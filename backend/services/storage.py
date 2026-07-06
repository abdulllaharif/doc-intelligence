"""File storage helpers — saves uploads under config.UPLOAD_DIR."""
from __future__ import annotations

import shutil
import uuid
from pathlib import Path

from fastapi import UploadFile

from config import settings

# Extension → high-level file_type bucket used by the rest of the app
EXT_TO_TYPE: dict[str, str] = {
    ".pdf": "pdf",
    ".docx": "word",
    ".doc": "word",
    ".xlsx": "excel",
    ".xls": "excel",
    ".png": "image",
    ".jpg": "image",
    ".jpeg": "image",
    ".gif": "image",
    ".bmp": "image",
    ".tiff": "image",
    ".webp": "image",
}


def detect_file_type(filename: str) -> str | None:
    ext = Path(filename).suffix.lower()
    return EXT_TO_TYPE.get(ext)


def save_upload(upload: UploadFile) -> tuple[str, str, str]:
    """Persist an uploaded file to disk.

    Returns (saved_path, original_filename, file_type).
    Raises ValueError for unsupported file types.
    """
    if not upload.filename:
        raise ValueError("Missing filename on upload")

    file_type = detect_file_type(upload.filename)
    if file_type is None:
        raise ValueError(f"Unsupported file type: {upload.filename}")

    ext = Path(upload.filename).suffix.lower()
    saved_name = f"{uuid.uuid4().hex}{ext}"
    dest = settings.UPLOAD_DIR / saved_name

    with dest.open("wb") as out:
        shutil.copyfileobj(upload.file, out)

    return str(dest), upload.filename, file_type


def delete_file(path: str) -> None:
    """Remove a stored file. Silent if it's already gone."""
    try:
        Path(path).unlink(missing_ok=True)
    except OSError:
        # Best-effort cleanup; don't crash the request on FS issues
        pass
