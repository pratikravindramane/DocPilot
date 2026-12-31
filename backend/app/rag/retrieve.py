import re
import uuid

from rank_bm25 import BM25Okapi
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.models import Chunk
from app.rag import gemini, store


def tokenize(text: str) -> list[str]:
    return re.findall(r"\w+", text.lower())


def keyword_search(session: Session, workspace_id: uuid.UUID, question: str, limit: int) -> list[uuid.UUID]:
    # builds the index per question: simple, and fine for a few thousand chunks
    rows = session.execute(select(Chunk.id, Chunk.text).where(Chunk.workspace_id == workspace_id)).all()
    if not rows:
        return []
    documents = [tokenize(text) for _, text in rows]
    words = set(tokenize(question))
    scores = BM25Okapi(documents).get_scores(list(words))
    ranked = sorted(range(len(rows)), key=lambda i: scores[i], reverse=True)
    return [rows[i][0] for i in ranked if words & set(documents[i])][:limit]


def rrf(*rankings: list[uuid.UUID]) -> list[uuid.UUID]:
    """Reciprocal rank fusion: items ranked high in any list rise to the top."""
    scores: dict[uuid.UUID, float] = {}
    for ranking in rankings:
        for rank, item in enumerate(ranking, start=1):
            scores[item] = scores.get(item, 0) + 1 / (60 + rank)
    return sorted(scores, key=lambda item: scores[item], reverse=True)


def retrieve(session: Session, workspace_id: uuid.UUID, question: str, k: int = 5, hybrid: bool = True) -> list[Chunk]:
    ids = store.search(workspace_id, gemini.embed_query(question), 20)
    if hybrid:
        ids = rrf(ids, keyword_search(session, workspace_id, question, 20))
    query = select(Chunk).where(Chunk.id.in_(ids), Chunk.workspace_id == workspace_id)
    found = {c.id: c for c in session.scalars(query)}
    return [found[i] for i in ids if i in found][:k]
