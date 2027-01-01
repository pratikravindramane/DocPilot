import Link from "next/link";
import { useState } from "react";
import { Logo } from "@/components/ui/Logo";
import { ui } from "@/components/ui/styles";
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
    <div className="grid min-h-dvh place-items-center bg-[radial-gradient(600px_circle_at_15%_10%,rgb(124_108_255/0.22),transparent_60%),radial-gradient(600px_circle_at_90%_90%,rgb(176_108_255/0.18),transparent_60%)] p-4">
      <form onSubmit={submit} className="grid w-full max-w-sm animate-rise gap-4 rounded-3xl border border-line bg-surface p-8 shadow-xl">
        <Link href="/" aria-label="Back to home"><Logo /></Link>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{signup ? "Create your account" : "Welcome back"}</h1>
          <p className={ui.muted}>Ask questions, get answers cited from your PDFs.</p>
        </div>
        <label className={ui.field}>
          Email
          <input className={ui.input} name="email" type="email" placeholder="you@example.com" autoComplete="email" required />
        </label>
        <label className={ui.field}>
          Password
          <input className={ui.input} name="password" type="password" placeholder="8+ characters" minLength={8} required
            autoComplete={signup ? "new-password" : "current-password"} />
        </label>
        {signup && (
          <label className={ui.field}>
            Invite code
            <input className={ui.input} name="code" required />
          </label>
        )}
        {error && <p className={ui.error} role="alert">{error}</p>}
        <button className={ui.primary} disabled={busy}>
          {busy ? "Please wait…" : signup ? "Create account" : "Log in"}
        </button>
        <button type="button" className="text-sm text-accent" onClick={() => { setSignup(!signup); setError(""); }}>
          {signup ? "I already have an account" : "New here? Sign up"}
        </button>
        <p className="rounded-xl bg-soft px-3 py-2.5 text-xs text-dim">
          Demo project. Do not upload confidential PDFs: free AI tiers may use the content.
        </p>
      </form>
    </div>
  );
}