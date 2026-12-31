# DocPilot

Teams upload PDFs, ask questions and get streamed answers that cite the exact page.

```mermaid
flowchart LR
  B[Browser] --> CF[Cloudflare Pages<br/>Next.js + /api proxy]
  CF --> API[Render: FastAPI + RQ worker]
  API --> PG[(Neon Postgres)]
  API --> Q[(Qdrant Cloud)]
  API --> R[(Upstash Redis<br/>queue, cache, rate limits)]
  API --> G[Gemini API]
```

- Upload: save the PDF, queue a job, split by page, embed into Qdrant.
- Ask: cache, then vector search + BM25 merged with reciprocal rank fusion, then a streamed answer with page citations.
- Every query is filtered by a workspace the server has checked you belong to.

## Run locally
```bash
cp .env.example .env        # add GOOGLE_API_KEY from aistudio.google.com
docker compose up -d

cd backend                  # terminal 1 (venv active)
pip install -r requirements-dev.txt
alembic upgrade head
uvicorn app.main:app --reload   # also runs the upload worker

cd frontend                 # terminal 2
npm install
npm run dev
```
Open http://localhost:3000 and sign up with the invite code from `SIGNUP_CODE`.
Tests: `cd backend && pytest` (needs Postgres and Redis running; Gemini is faked).

## Deploy (free tiers)
1. Push to GitHub.
2. Create a Neon database, a Qdrant Cloud free cluster and an Upstash Redis database.
3. Render: New > Web Service, your repo, Root Directory `backend`, Docker, Free, health check path `/health`.
   Environment variables:
   - `ENVIRONMENT=production`
   - `DATABASE_URL` (Neon connection string, `postgresql://...?sslmode=require`)
   - `REDIS_URL` (Upstash, starts with `rediss://`)
   - `QDRANT_URL`, `QDRANT_API_KEY`
   - `GOOGLE_API_KEY`
   - `JWT_SECRET` (`python -c "import secrets; print(secrets.token_urlsafe(48))"`)
   - `SIGNUP_CODE`
4. Cloudflare Pages: connect the repo, Root directory `frontend`, build command `npm run build`,
   output `out`, variable `BACKEND_URL=https://<your-service>.onrender.com`.
5. Check `<backend>/ready`, then sign up on the Pages link.

## Retrieval evaluation
Upload your PDFs, write 30-50 cases in `backend/eval/questions.json` (question, file name, page holding the answer), then:
```bash
cd backend && python -m eval.run_eval <workspace_id>
```
The workspace id is in the `/api/workspaces` response. Run it where `.env` points at the data you uploaded to.

## Known limits
- Text PDFs only (no OCR). PDFs are stored in Postgres, so keep them small.
- BM25 index is rebuilt per question; fine for small workspaces.
- Free hosting sleeps, so the first request is slow. An unused Qdrant cluster gets suspended.
- Free Gemini tier may use uploaded content. Do not upload confidential files.
