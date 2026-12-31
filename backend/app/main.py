from contextlib import asynccontextmanager

from fastapi import FastAPI, Response
from sqlalchemy import text

from app.api import auth, chat, documents
from app.core.config import get_settings
from app.core.redis import get_redis
from app.db.session import get_engine
from app.rag import store
from app.worker import start_worker

@asynccontextmanager
async def lifespan(app: FastAPI):
    if get_settings().run_worker:
        start_worker()
    yield


app = FastAPI(title="DocPilot API", lifespan=lifespan)
for module in (auth, documents, chat):
    app.include_router(module.router)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/ready")
def ready(response: Response) -> dict[str, str]:
    def postgres():
        with get_engine().connect() as conn:
            conn.execute(text("SELECT 1"))

    checks = {"postgres": postgres, "redis": lambda: get_redis().ping(),
              "qdrant": lambda: store.client().get_collections()}
    results = {}
    for name, check in checks.items():
        try:
            check()
            results[name] = "ok"
        except Exception:
            results[name] = "error"
            response.status_code = 503
    return results
