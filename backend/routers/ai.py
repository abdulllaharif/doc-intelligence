"""AI endpoints: summarize, extract fields, Q&A."""
from __future__ import annotations

from typing import Any

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from database import get_db
from models import Document, ExtractedField
from services import ai_service

router = APIRouter(prefix="/api/ai", tags=["ai"])


class AskBody(BaseModel):
    question: str


class AskResponse(BaseModel):
    answer: str


class SummaryResponse(BaseModel):
    summary: str


class FieldOut(BaseModel):
    id: str
    field_name: str
    field_value: str
    confidence: float

    class Config:
        from_attributes = True


def _require_doc_with_text(document_id: str, db: Session) -> Document:
    doc = db.get(Document, document_id)
    if doc is None:
        raise HTTPException(status_code=404, detail="Document not found")
    if not doc.raw_text:
        raise HTTPException(
            status_code=400,
            detail="Document has no extracted text yet. Try again once processing completes.",
        )
    return doc


@router.post("/{document_id}/summarize", response_model=SummaryResponse)
def summarize(document_id: str, db: Session = Depends(get_db)) -> Any:
    doc = _require_doc_with_text(document_id, db)
    try:
        doc.summary = ai_service.summarize(doc.raw_text)
        db.commit()
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Gemini error: {exc}")
    return {"summary": doc.summary}


@router.post("/{document_id}/extract", response_model=list[FieldOut])
def extract(document_id: str, db: Session = Depends(get_db)) -> Any:
    doc = _require_doc_with_text(document_id, db)

    try:
        fields = ai_service.extract_fields(doc.raw_text)
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Gemini error: {exc}")

    # Replace any previously extracted fields with the fresh set
    db.query(ExtractedField).filter(ExtractedField.document_id == doc.id).delete()
    created: list[ExtractedField] = []
    for f in fields:
        record = ExtractedField(
            document_id=doc.id,
            field_name=f["field_name"],
            field_value=f["field_value"],
            confidence=f["confidence"],
        )
        db.add(record)
        created.append(record)
    db.commit()
    for r in created:
        db.refresh(r)
    return created


@router.post("/{document_id}/ask", response_model=AskResponse)
def ask(document_id: str, body: AskBody, db: Session = Depends(get_db)) -> Any:
    question = body.question.strip()
    if not question:
        raise HTTPException(status_code=400, detail="question must not be empty")

    doc = _require_doc_with_text(document_id, db)
    try:
        answer = ai_service.answer_question(doc.raw_text, question)
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Gemini error: {exc}")
    return {"answer": answer}
