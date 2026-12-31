export type Workspace = { id: string; name: string };
export type Doc = { id: string; filename: string; status: string; error: string | null };
export type Source = { n: number; document_id: string; filename: string; page: number };
export type Message = { question: string; answer: string; sources: Source[] };

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export async function api(path: string, workspace?: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers);
  if (workspace) headers.set("X-Workspace-Id", workspace);
  if (typeof init.body === "string") headers.set("Content-Type", "application/json");
  const response = await fetch(`/api${path}`, { ...init, headers });
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    const detail = typeof body?.detail === "string" ? body.detail : "Check your input, or try again in a minute";
    throw new ApiError(response.status, detail);
  }
  return response;
}

// EventSource cannot POST, so read the server-sent events from the fetch stream
export async function ask(workspace: string, question: string, onEvent: (name: string, data: unknown) => void) {
  const response = await api("/chat", workspace, { method: "POST", body: JSON.stringify({ question }) });
  const reader = response.body!.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) return;
    buffer += value;
    const blocks = buffer.split("\n\n");
    buffer = blocks.pop()!; // the last piece may be incomplete
    for (const block of blocks) {
      const [event, data] = block.split("\n");
      onEvent(event.slice("event: ".length), JSON.parse(data.slice("data: ".length)));
    }
  }
}
