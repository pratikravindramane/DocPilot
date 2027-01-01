import type { IconName } from "@/components/ui/Icon";

// All Home page text lives here. Delete anything you have not actually built.
export const AUTHOR = "Pratik Mane";
export const REPO_URL = ""; // add your GitHub link to show the button

export const features: { icon: IconName; title: string; text: string }[] = [
  { icon: "search", title: "Hybrid search", text: "Meaning-based search in Qdrant plus BM25 keyword search." },
  { icon: "logo", title: "Page citations", text: "Each answer links to the exact PDF page it came from." },
  { icon: "bolt", title: "Streamed answers", text: "Text appears as the model writes it, over server-sent events." },
  { icon: "users", title: "Team workspaces", text: "Invite members. Each workspace sees only its own documents." },
  { icon: "clock", title: "Background ingestion", text: "An RQ worker splits and embeds PDFs without blocking uploads." },
  { icon: "lock", title: "Guard rails", text: "Login, rate limiting, upload size limits and Redis caching." },
];

export const pipelines = [
  {
    name: "Ingestion",
    steps: [
      ["Upload", "PDF saved in Postgres with a size limit, status “queued”."],
      ["Queue", "Redis + RQ hands the job to a worker."],
      ["Split", "LangChain splits the pages into chunks."],
      ["Embed", "Gemini embeddings stored in Qdrant with workspace_id and page."],
    ],
  },
  {
    name: "Answering",
    steps: [
      ["Cache", "A Redis cache is checked first."],
      ["Retrieve", "Qdrant (meaning) and BM25 (keywords) find passages."],
      ["Generate", "Gemini writes an answer from those passages."],
      ["Stream", "Tokens and clickable citations reach the browser."],
    ],
  },
];

export const stack = [
  { layer: "Frontend", items: ["Next.js", "TypeScript", "Tailwind CSS", "Cloudflare Pages"] },
  { layer: "Backend", items: ["FastAPI", "Pydantic", "LangChain", "Redis + RQ"] },
  { layer: "AI and data", items: ["Gemini API", "Qdrant Cloud", "Neon Postgres", "Upstash Redis"] },
  { layer: "Delivery", items: ["Docker Compose", "Render", "GitHub Actions"] },
];

export const journey = [
  { title: "Foundations", text: "FastAPI and Postgres behind a Next.js frontend, with login and workspaces." },
  { title: "Ingestion", text: "PDF upload and a background job that chunks and embeds every page." },
  { title: "Retrieval", text: "Vector search combined with BM25, scoped to the workspace." },
  { title: "Chat", text: "Streaming answers, page citations and saved history." },
  { title: "Quality", text: "Rate limits, tests, retrieval test questions and GitHub Actions." },
  { title: "Deployment", text: "Live on free tiers: the API and worker share one 512 MB container, with no torch." },
];