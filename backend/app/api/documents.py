import logging
import uuid
from datetime import datetime
from pathlib import PurePath
from urllib.parse import quote

from fastapi import APIRouter, HTTPException, Response, UploadFile
from pydantic import BaseModel, ConfigDict
from rq import Queue
from sqlalchemy import select

from app.api.deps import SessionDep, UserDep, WorkspaceDep, require_member
from app.core.config import get_settings
from app.core.redis import get_redis, rate_limit
from app.db.models import Document
from app.rag import store
from app.rag.ingest import ingest_document

router = APIRouter(prefix="/documents")
logger = logging.getLogger("uvicorn.error")


class DocumentOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    filename: str
    size_bytes: int
    status: str
    error: str | None
    created_at: datetime


def enqueue(document_id: uuid.UUID) -> None:
    Queue(connection=get_redis()).enqueue(ingest_document, str(document_id), job_timeout=600)


@router.post("", response_model=DocumentOut, status_code=201)
def upload(file: UploadFile, session: SessionDep, workspace_id: WorkspaceDep) -> Document:
    rate_limit(f"upload:{workspace_id}", 10)
    max_mb = get_settings().max_upload_mb
    content = file.file.read(max_mb * 1024 * 1024 + 1)
    if len(content) > max_mb * 1024 * 1024:
        raise HTTPException(413, f"File is larger than {max_mb} MB")
    if not content.startswith(b"%PDF-"):
        raise HTTPException(415, "Only PDF files are accepted")
    document = Document(
        workspace_id=workspace_id,
        filename=PurePath(file.filename or "document.pdf").name[-255:],
        size_bytes=len(content),
        content=content,
    )
    session.add(document)
    session.commit()
    try:
        enqueue(document.id)
    except Exception:
        logger.exception("enqueue failed")
        document.status, document.error = "failed", "Could not queue the file. Delete it and retry."
        session.commit()
    return document


@router.get("", response_model=list[DocumentOut])
def list_documents(session: SessionDep, workspace_id: WorkspaceDep):
    query = select(Document).where(Document.workspace_id == workspace_id)
    return list(session.scalars(query.order_by(Document.created_at.desc())))


@router.delete("/{document_id}", status_code=204)
def delete_document(document_id: uuid.UUID, session: SessionDep, workspace_id: WorkspaceDep):
    document = session.get(Document, document_id)
    if not document or document.workspace_id != workspace_id:
        raise HTTPException(404, "Not found")
    store.delete_document(document_id)
    session.delete(document)
    session.commit()


@router.get("/{document_id}/file")
def view_file(document_id: uuid.UUID, session: SessionDep, user: UserDep) -> Response:
    # opened by a plain link, so membership is checked from the document itself
    document = session.get(Document, document_id)
    if not document:
        raise HTTPException(404, "Not found")
    require_member(session, document.workspace_id, user)
    name = quote(document.filename)
    return Response(
        document.content,
        media_type="application/pdf",
        headers={"Content-Disposition": f"inline; filename*=UTF-8''{name}"},
    )
