import uuid
from functools import lru_cache

from qdrant_client import QdrantClient, models

from app.core.config import get_settings
from app.rag.gemini import DIM

COLLECTION = "chunks"


@lru_cache
def client() -> QdrantClient:
    s = get_settings()
    if s.qdrant_url == ":memory:":
        qdrant = QdrantClient(":memory:")
    else:
        qdrant = QdrantClient(url=s.qdrant_url, api_key=s.qdrant_api_key or None, timeout=30)
    ensure_collection(qdrant)
    return qdrant


def ensure_collection(qdrant: QdrantClient) -> None:
    if qdrant.collection_exists(COLLECTION):
        return
    params = models.VectorParams(size=DIM, distance=models.Distance.COSINE)
    qdrant.create_collection(COLLECTION, vectors_config=params)
    for field in ("workspace_id", "document_id"):
        qdrant.create_payload_index(COLLECTION, field, models.PayloadSchemaType.KEYWORD)


def _match(field: str, value: uuid.UUID) -> models.Filter:
    condition = models.FieldCondition(key=field, match=models.MatchValue(value=str(value)))
    return models.Filter(must=[condition])


def add(chunks: list, vectors: list[list[float]]) -> None:
    points = [
        models.PointStruct(
            id=str(c.id),
            vector=v,
            payload={"workspace_id": str(c.workspace_id), "document_id": str(c.document_id), "page": c.page},
        )
        for c, v in zip(chunks, vectors, strict=True)
    ]
    for start in range(0, len(points), 100):
        client().upsert(COLLECTION, points[start : start + 100])


def search(workspace_id: uuid.UUID, vector: list[float], limit: int) -> list[uuid.UUID]:
    result = client().query_points(
        COLLECTION, query=vector, query_filter=_match("workspace_id", workspace_id), limit=limit
    )
    return [uuid.UUID(str(p.id)) for p in result.points]


def delete_document(document_id: uuid.UUID) -> None:
    client().delete(COLLECTION, models.FilterSelector(filter=_match("document_id", document_id)))
