# Progress
## Done
- Auth, workspaces and members, upload, RQ ingestion, hybrid retrieval, streamed cited answers,
  history, cache, rate limits, frontend, tests, CI, Dockerfile, eval script
## Decisions
- PDFs and chunk text in Postgres; RQ worker runs as a thread in the API process (two processes used about 510 MB)
- JWT in an HttpOnly cookie; Cloudflare proxies /api so it stays same-site
- Signup needs an invite code
## Next
- Test with a real Gemini key, deploy, write eval questions, record measured numbers
