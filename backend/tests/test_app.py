from fastapi.testclient import TestClient

from app.main import app
from app.rag import ingest
from app.rag.retrieve import rrf


def upload(client, data=b"%PDF-1.7 test"):
    return client.post("/documents", files={"file": ("a.pdf", data, "application/pdf")})


def test_login_required():
    assert TestClient(app).get("/workspaces").status_code == 401


def test_upload_limits(new_user):
    client = new_user()
    assert upload(client, b"hello").status_code == 415
    assert upload(client, b"%PDF-" + b"0" * (10 * 1024 * 1024)).status_code == 413
    assert upload(client).json()["status"] == "queued"


def test_workspaces_are_isolated(new_user):
    alice, bob = new_user(), new_user()
    doc = upload(alice).json()["id"]
    assert bob.get("/documents").json() == []
    assert bob.get(f"/documents/{doc}/file").status_code == 404
    assert bob.delete(f"/documents/{doc}").status_code == 404
    bob.headers["X-Workspace-Id"] = alice.headers["X-Workspace-Id"]
    assert bob.get("/documents").status_code == 404


def test_ingest_then_ask(new_user, monkeypatch):
    monkeypatch.setattr(ingest, "split_pdf", lambda content: [(3, "The sky is blue.")])
    alice, bob = new_user(), new_user()
    doc = upload(alice).json()["id"]
    ingest.ingest_document(doc)
    assert alice.get("/documents").json()[0]["status"] == "ready"
    for _ in range(2):  # second time comes from the cache
        body = alice.post("/chat", json={"question": "What colour is the sky?"}).text
        assert '"page": 3' in body and "event: done" in body
    assert len(alice.get("/chat/history").json()) == 2
    assert '"page"' not in bob.post("/chat", json={"question": "What colour is the sky?"}).text


def test_rate_limit(new_user):
    client = new_user()
    codes = [client.post("/chat", json={"question": "hi"}).status_code for _ in range(11)]
    assert codes[-1] == 429


def test_rrf_prefers_items_in_both_lists():
    assert rrf([1, 2], [2, 3])[0] == 2
