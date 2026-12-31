import os
import uuid

os.environ.update(QDRANT_URL=":memory:", SIGNUP_CODE="test-code", ENVIRONMENT="development",
                  JWT_SECRET="test-secret-that-is-long-enough-for-hs256")

import pytest
from fastapi.testclient import TestClient

from app.api import documents
from app.core.redis import get_redis
from app.main import app
from app.rag import gemini


@pytest.fixture(autouse=True)
def fakes(monkeypatch):
    # no Gemini calls in tests
    vector = [1.0] + [0.0] * (gemini.DIM - 1)
    monkeypatch.setattr(gemini, "embed_documents", lambda texts: [vector for _ in texts])
    monkeypatch.setattr(gemini, "embed_query", lambda text: vector)
    monkeypatch.setattr(gemini, "stream_answer", lambda prompt: iter(["Blue ", "[1]"]))
    monkeypatch.setattr(documents, "enqueue", lambda document_id: None)
    for key in get_redis().scan_iter("rl:*"):
        get_redis().delete(key)


@pytest.fixture
def new_user():
    def make():
        client = TestClient(app)
        email = f"{uuid.uuid4().hex}@example.com"
        body = {"email": email, "password": "password123", "code": "test-code"}
        assert client.post("/auth/signup", json=body).status_code == 201
        client.headers["X-Workspace-Id"] = client.get("/workspaces").json()[0]["id"]
        return client

    return make
