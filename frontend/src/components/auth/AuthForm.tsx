import { useState } from "react";
import { Logo } from "@/components/ui/Logo";
import { api } from "@/lib/api";
import { errorText } from "@/lib/errors";

export function AuthForm({ onDone }: { onDone: () => void }) {
  const [signup, setSignup] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = JSON.stringify(Object.fromEntries(new FormData(event.currentTarget)));
    setBusy(true);
    setError("");
    try {
      await api(signup ? "/auth/signup" : "/auth/login", undefined, { method: "POST", body });
      onDone();
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="center">
      <form className="card" onSubmit={submit}>
        <Logo />
        <div>
          <h1>{signup ? "Create your account" : "Welcome back"}</h1>
          <p className="muted">Ask questions, get answers cited from your PDFs.</p>
        </div>
        <label className="field">
          Email
          <input name="email" type="email" placeholder="you@example.com" autoComplete="email" required />
        </label>
        <label className="field">
          Password
          <input name="password" type="password" placeholder="8+ characters" minLength={8} required
            autoComplete={signup ? "new-password" : "current-password"} />
        </label>
        {signup && (
          <label className="field">
            Invite code
            <input name="code" required />
          </label>
        )}
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn primary" disabled={busy}>
          {busy ? "Please wait…" : signup ? "Create account" : "Log in"}
        </button>
        <button type="button" className="link" onClick={() => { setSignup(!signup); setError(""); }}>
          {signup ? "I already have an account" : "New here? Sign up"}
        </button>
        <p className="notice">Demo project. Do not upload confidential PDFs: free AI tiers may use the content.</p>
      </form>
    </div>
  );
}