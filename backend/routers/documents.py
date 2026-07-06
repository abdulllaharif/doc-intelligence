"""Document endpoints: upload, list, retrieve, delete."""
from __future__ import annotations

from datetime import datetime
from typing import Any

from fastapi import APIRouter, BackgroundTasks, Depends, File, HTTPException, UploadFile
from pydantic import BaseModel
from sqlalchemy import or_
from sqlalchemy.orm import Session

from database import SessionLocal, get_db
from models import Document, ExtractedField, Note
from services import ai_service, file_parser, storage

router = APIRouter(prefix="/api/documents", tags=["documents"])


# ---------- Pydantic schemas ----------

class FieldOut(BaseModel):
    id: str
    field_name: str
    field_value: str
    confidence: float

    class Config:
        from_attributes = True


class NoteOut(BaseModel):
    id: str
    content: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class DocumentSummaryOut(BaseModel):
    id: str
    filename: str
    file_type: str
    status: str
    summary: str | None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class DocumentDetailOut(DocumentSummaryOut):
    raw_text: str | None
    file_path: str
    extracted_fields: list[FieldOut] = []
    notes: list[NoteOut] = []


# ---------- Background pipeline ----------

def _process_document(document_id: str) -> None:
    """Parse the file, then generate a summary and extracted fields."""
    db: Session = SessionLocal()
    try:
        doc = db.get(Document, document_id)
        if doc is None:
            return

        doc.status = "processing"
        db.commit()

        try:
            doc.raw_text = file_parser.parse_file(doc.file_path, doc.file_type)
            db.commit()

            if doc.raw_text:
                doc.summary = ai_service.summarize(doc.raw_text)

                fields = ai_service.extract_fields(doc.raw_text)
                for f in fields:
                    db.add(
                        ExtractedField(
                            document_id=doc.id,
                            field_name=f["field_name"],
                            field_value=f["field_value"],
                            confidence=f["confidence"],
                        )
                    )

            doc.status = "done"
            db.commit()
        except Exception:
            doc.status = "failed"
            db.commit()
            raise
    finally:
        db.close()


# ---------- Endpoints ----------

@router.post("/upload", response_model=DocumentDetailOut)
async def upload_document(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
) -> Any:
    try:
        saved_path, original_name, file_type = storage.save_upload(file)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))

    doc = Document(
        filename=original_name,
        file_type=file_type,
        file_path=saved_path,
        status="pending",
    )
    db.add(doc)
    db.commit()
    db.refresh(doc)

    background_tasks.add_task(_process_document, doc.id)
    return doc


@router.get("", response_model=list[DocumentSummaryOut])
def list_documents(
    search: str | None = None,
    db: Session = Depends(get_db),
) -> Any:
    query = db.query(Document)
    if search:
        like = f"%{search}%"
        query = query.filter(
            or_(Document.filename.ilike(like), Document.summary.ilike(like))
        )
    return query.order_by(Document.created_at.desc()).all()


@router.get("/{document_id}", response_model=DocumentDetailOut)
def get_document(document_id: str, db: Session = Depends(get_db)) -> Any:
    doc = db.get(Document, document_id)
    if doc is None:
        raise HTTPException(status_code=404, detail="Document not found")
    return doc


@router.delete("/{document_id}")
def delete_document(document_id: str, db: Session = Depends(get_db)) -> dict[str, str]:
    doc = db.get(Document, document_id)
    if doc is None:
        raise HTTPException(status_code=404, detail="Document not found")

    storage.delete_file(doc.file_path)
    db.delete(doc)
    db.commit()
    return {"status": "deleted", "id": document_id}
