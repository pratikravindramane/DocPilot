import io
import logging
import uuid

from langchain_text_splitters import RecursiveCharacterTextSplitter
from pypdf import PdfReader
from sqlalchemy import delete
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.db.models import Chunk, Document
from app.db.session import get_engine
from app.rag import gemini, store


def split_pdf(content: bytes) -> list[tuple[int, str]]:
    reader = PdfReader(io.BytesIO(content))
    limit = get_settings().max_pages
    if len(reader.pages) > limit:
        raise ValueError(f"PDF has more than {limit} pages")
    splitter = RecursiveCharacterTextSplitter(chunk_size=1000, chunk_overlap=150)
    pieces = [
        (number, piece)
        for number, page in enumerate(reader.pages, start=1)
        for piece in splitter.split_text((page.extract_text() or "").replace("\x00", ""))
    ]
    if not pieces:
        raise ValueError("No text found. Scanned PDFs are not supported.")
    return pieces


def ingest_document(document_id: str) -> None:
    with Session(get_engine()) as session:
        document = session.get(Document, uuid.UUID(document_id))
        if not document:
            return
        document.status, document.error = "processing", None
        session.commit()
        try:
            chunks = [
                Chunk(id=uuid.uuid4(), document_id=document.id, workspace_id=document.workspace_id,
                      page=page, text=text)
                for page, text in split_pdf(document.content)
            ]
            vectors = gemini.embed_documents([c.text for c in chunks])
            session.execute(delete(Chunk).where(Chunk.document_id == document.id))
            store.delete_document(document.id)
            session.add_all(chunks)
            session.flush()
            store.add(chunks, vectors)
            document.status = "ready"
            session.commit()
        except Exception as error:
            logging.exception("ingest failed")
            session.rollback()
            document.status = "failed"
            document.error = str(error)[:300] if isinstance(error, ValueError) else "Processing failed"
            session.commit()
