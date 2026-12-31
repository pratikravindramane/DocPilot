import { useEffect, useRef } from "react";
import type { Message } from "@/lib/api";
import { EmptyState } from "./EmptyState";
import { MessageItem } from "./MessageItem";

type Props = { messages: Message[]; loading: boolean; busy: boolean; error: string };

export function MessageList({ messages, loading, busy, error }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const stick = useRef(true);

  // Follow the streaming answer, unless the reader has scrolled up.
  useEffect(() => {
    if (stick.current && box.current) box.current.scrollTop = box.current.scrollHeight;
  }, [messages, error]);

  return (
    <div className="messages" ref={box}
      onScroll={(e) => {
        const el = e.currentTarget;
        stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
      }}>
      {loading && <span className="spinner" />}
      {!loading && messages.length === 0 && <EmptyState />}
      {messages.map((m, i) => (
        <MessageItem key={i} message={m} streaming={busy && i === messages.length - 1} />
      ))}
      {error && <p className="error banner" role="alert">{error}</p>}
    </div>
  );
}