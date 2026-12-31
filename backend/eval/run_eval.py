"""Usage (from backend/): python -m eval.run_eval <workspace_id>"""
import json
import sys
import time
import uuid
from pathlib import Path

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.models import Document
from app.db.session import get_engine
from app.rag.retrieve import retrieve

workspace = uuid.UUID(sys.argv[1])
cases = json.loads(Path(__file__).with_name("questions.json").read_text(encoding="utf-8"))
with Session(get_engine()) as session:
    names = dict(session.execute(
        select(Document.id, Document.filename).where(Document.workspace_id == workspace)).all())
    for label, hybrid in (("vector only", False), ("hybrid + BM25", True)):
        hits, reciprocal = 0, 0.0
        for case in cases:
            chunks = retrieve(session, workspace, case["question"], k=5, hybrid=hybrid)
            for rank, c in enumerate(chunks, start=1):
                if names[c.document_id] == case["document"] and c.page == case["page"]:
                    hits += 1
                    reciprocal += 1 / rank
                    break
            time.sleep(1)  # stay under the free embedding rate limit
        print(f"{label:14} hit@5={hits / len(cases):.2f}  MRR={reciprocal / len(cases):.2f}  n={len(cases)}")
