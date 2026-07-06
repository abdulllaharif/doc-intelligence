"""Notes endpoints: list-for-document, create, update, delete."""
from __future__ import annotations

from datetime import datetime
from typing import Any

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from database import get_db
from models import Document, Note

router = APIRouter(prefix="/api/notes", tags=["notes"])


class NoteIn(BaseModel):
    content: str


class NoteOut(BaseModel):
    id: str
    document_id: str
    content: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


@router.get("/{document_id}", response_model=list[NoteOut])
def list_notes(document_id: str, db: Session = Depends(get_db)) -> Any:
    if db.get(Document, document_id) is None:
        raise HTTPException(status_code=404, detail="Document not found")
    return (
        db.query(Note)
        .filter(Note.document_id == document_id)
        .order_by(Note.created_at.desc())
        .all()
    )


@router.post("/{document_id}", response_model=NoteOut)
def create_note(document_id: str, body: NoteIn, db: Session = Depends(get_db)) -> Any:
    if db.get(Document, document_id) is None:
        raise HTTPException(status_code=404, detail="Document not found")
    if not body.content.strip():
        raise HTTPException(status_code=400, detail="content must not be empty")

    note = Note(document_id=document_id, content=body.content.strip())
    db.add(note)
    db.commit()
    db.refresh(note)
    return note


@router.put("/{note_id}", response_model=NoteOut)
def update_note(note_id: str, body: NoteIn, db: Session = Depends(get_db)) -> Any:
    note = db.get(Note, note_id)
    if note is None:
        raise HTTPException(status_code=404, detail="Note not found")
    if not body.content.strip():
        raise HTTPException(status_code=400, detail="content must not be empty")

    note.content = body.content.strip()
    db.commit()
    db.refresh(note)
    return note


@router.delete("/{note_id}")
def delete_note(note_id: str, db: Session = Depends(get_db)) -> dict[str, str]:
    note = db.get(Note, note_id)
    if note is None:
        raise HTTPException(status_code=404, detail="Note not found")
    db.delete(note)
    db.commit()
    return {"status": "deleted", "id": note_id}
