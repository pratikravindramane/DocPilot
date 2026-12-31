import time
from collections.abc import Iterator

from langchain_google_genai import ChatGoogleGenerativeAI, GoogleGenerativeAIEmbeddings

from app.core.config import get_settings

DIM = 768


def _embeddings() -> GoogleGenerativeAIEmbeddings:
    s = get_settings()
    return GoogleGenerativeAIEmbeddings(
        model=s.embedding_model, google_api_key=s.google_api_key, output_dimensionality=DIM
    )


def embed_documents(texts: list[str]) -> list[list[float]]:
    client, vectors = _embeddings(), []
    for start in range(0, len(texts), 20):
        for attempt in range(5):
            try:
                vectors += client.embed_documents(texts[start : start + 20])
                break
            except Exception:
                if attempt == 4:
                    raise
                time.sleep(15 * (attempt + 1))  # free tier rate limits
    return vectors


def embed_query(text: str) -> list[float]:
    return _embeddings().embed_query(text)


def stream_answer(prompt: list[tuple[str, str]]) -> Iterator[str]:
    s = get_settings()
    model = ChatGoogleGenerativeAI(model=s.chat_model, google_api_key=s.google_api_key)
    for chunk in model.stream(prompt):
        if chunk.text:
            yield str(chunk.text)
