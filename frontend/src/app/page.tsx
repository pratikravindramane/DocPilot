"use client";

import { useCallback, useEffect, useState } from "react";
import { api, ApiError, ask, type Doc, type Message, type Source, type Workspace } from "@/lib/api";

const text = (error: unknown) => (error instanceof Error ? error.message : "Something went wrong");

export default function Home() {
  const [workspaces, setWorkspaces] = useState<Workspace[] | null>(null);
  const [signedOut, setSignedOut] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      setWorkspaces(await (await api("/workspaces")).json());
      setSignedOut(false);
      setError("");
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) setSignedOut(true);
      else setError("The server is waking up. Reload in a minute.");
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  if (signedOut) return <Auth onDone={load} />;
  if (!workspaces) return <p className="auth">{error || "Loading… the free server can take a minute to wake."}</p>;
  return <App workspaces={workspaces} reload={load} onLogout={() => setSignedOut(true)} />;
}

function Auth({ onDone }: { onDone: () => void }) {
  const [signup, setSignup] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = JSON.stringify(Object.fromEntries(new FormData(event.currentTarget)));
    try {
      await api(signup ? "/auth/signup" : "/auth/login", undefined, { method: "POST", body });
      onDone();
    } catch (e) {
      setError(text(e));
    }
  }

  return (
    <form className="auth" onSubmit={submit}>
      <h1>DocPilot</h1>
      <input name="email" type="email" placeholder="Email" required />
      <input name="password" type="password" placeholder="Password (8+ characters)" minLength={8} required />
      {signup && <input name="code" placeholder="Invite code" required />}
      <button className="primary">{signup ? "Create account" : "Log in"}</button>
      <button type="button" onClick={() => setSignup(!signup)}>
        {signup ? "I have an account" : "Sign up"}
      </button>
      {error && <p className="error">{error}</p>}
      <p className="muted">Demo project. Do not upload confidential PDFs: free AI tiers may use the content.</p>
    </form>
  );
}

function App({ workspaces, reload, onLogout }: { workspaces: Workspace[]; reload: () => void; onLogout: () => void }) {
  const [workspace, setWorkspace] = useState(workspaces[0].id);

  async function create() {
    const name = window.prompt("Workspace name");
    if (!name) return;
    const created = await (await api("/workspaces", undefined, { method: "POST", body: JSON.stringify({ name }) })).json();
    await reload();
    setWorkspace(created.id);
  }

  async function invite() {
    const email = window.prompt("Email of a registered user");
    if (!email) return;
    try {
      await api(`/workspaces/${workspace}/members`, undefined, { method: "POST", body: JSON.stringify({ email }) });
      window.alert("Added");
    } catch (e) {
      window.alert(text(e));
    }
  }

  async function logout() {
    await api("/auth/logout", undefined, { method: "POST" });
    onLogout();
  }

  return (
    <div className="app">
      <aside>
        <h2>DocPilot</h2>
        <select value={workspace} onChange={(e) => setWorkspace(e.target.value)} aria-label="Workspace">
          {workspaces.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
        </select>
        <div>
          <button onClick={create}>New</button> <button onClick={invite}>Invite</button>{" "}
          <button onClick={logout}>Log out</button>
        </div>
        {/* key resets the state when the workspace changes */}
        <Documents key={workspace} workspace={workspace} />
      </aside>
      <Chat key={workspace} workspace={workspace} />
    </div>
  );
}

function Documents({ workspace }: { workspace: string }) {
  const [docs, setDocs] = useState<Doc[]>([]);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      setDocs(await (await api("/documents", workspace)).json());
    } catch (e) {
      setError(text(e));
    }
  }, [workspace]);

  const pending = docs.some((d) => d.status === "queued" || d.status === "processing");

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
    if (!pending) return;
    const timer = setInterval(load, 3000);
    return () => clearInterval(timer);
  }, [load, pending]);

  async function upload(event: React.ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    const body = new FormData();
    body.set("file", file);
    setError("");
    try {
      await api("/documents", workspace, { method: "POST", body });
      await load();
    } catch (e) {
      setError(text(e));
    }
    input.value = "";
  }

  async function remove(id: string) {
    if (!window.confirm("Delete this document?")) return;
    try {
      await api(`/documents/${id}`, workspace, { method: "DELETE" });
      await load();
    } catch (e) {
      setError(text(e));
    }
  }

  return (
    <>
      <input type="file" accept="application/pdf" onChange={upload} aria-label="Upload PDF" />
      {error && <p className="error">{error}</p>}
      <ul>
        {docs.map((d) => (
          <li key={d.id}>
            <span>
              <a href={`/api/documents/${d.id}/file`} target="_blank">{d.filename}</a>
              <br />
              <span className="muted">{d.error ?? d.status}</span>
            </span>
            <button onClick={() => remove(d.id)} aria-label={`Delete ${d.filename}`}>✕</button>
          </li>
        ))}
      </ul>
    </>
  );
}

function Chat({ workspace }: { workspace: string }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [question, setQuestion] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/chat/history", workspace)
      .then((r) => r.json())
      .then(setMessages)
      .catch((e) => setError(text(e)));
  }, [workspace]);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const asked = question.trim();
    if (!asked) return;
    setBusy(true);
    setError("");
    setQuestion("");
    setMessages((m) => [...m, { question: asked, answer: "", sources: [] }]);
    const update = (change: (last: Message) => Message) =>
      setMessages((m) => [...m.slice(0, -1), change(m[m.length - 1])]);
    try {
      await ask(workspace, asked, (name, data) => {
        if (name === "sources") update((l) => ({ ...l, sources: data as Source[] }));
        if (name === "token") update((l) => ({ ...l, answer: l.answer + (data as string) }));
        if (name === "error") setError(data as string);
      });
    } catch (e) {
      setError(text(e));
    }
    setBusy(false);
  }

  return (
    <main>
      <div className="messages">
        {messages.length === 0 && <p className="muted">Upload a PDF, wait for “ready”, then ask about it.</p>}
        {messages.map((m, i) => (
          <div className="message" key={i}>
            <p className="question">{m.question}</p>
            <p>{m.answer || "…"}</p>
            <div className="sources">
              {m.sources.map((s) => (
                <a key={s.n} href={`/api/documents/${s.document_id}/file#page=${s.page}`} target="_blank">
                  [{s.n}] {s.filename}, p. {s.page}
                </a>
              ))}
            </div>
          </div>
        ))}
        {error && <p className="error">{error}</p>}
      </div>
      <form className="ask" onSubmit={submit}>
        <input value={question} onChange={(e) => setQuestion(e.target.value)} maxLength={1000}
          placeholder="Ask about your documents" aria-label="Question" />
        <button className="primary" disabled={busy}>Ask</button>
      </form>
    </main>
  );
}
