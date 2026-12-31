import { useEffect, useState } from "react";
import { api, ask, type Message, type Source } from "@/lib/api";
import { errorText } from "@/lib/errors";

export function useChat(workspace: string) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/chat/history", workspace)
      .then((r) => r.json())
      .then(setMessages)
      .catch((e) => setError(errorText(e)))
      .finally(() => setLoading(false));
  }, [workspace]);

  async function send(question: string) {
    setBusy(true);
    setError("");
    setMessages((m) => [...m, { question, answer: "", sources: [] }]);
    const update = (change: (last: Message) => Message) =>
      setMessages((m) => [...m.slice(0, -1), change(m[m.length - 1])]);
    try {
      await ask(workspace, question, (name, data) => {
        if (name === "sources") update((l) => ({ ...l, sources: data as Source[] }));
        if (name === "token") update((l) => ({ ...l, answer: l.answer + (data as string) }));
        if (name === "error") setError(data as string);
      });
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  }

  return { messages, loading, busy, error, send };
}