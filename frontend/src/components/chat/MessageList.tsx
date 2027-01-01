import { useEffect, useRef } from "react";
import { Spinner } from "@/components/ui/Spinner";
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
    <div ref={box} className="flex-1 overflow-y-auto px-4 py-6"
      onScroll={(e) => {
        const el = e.currentTarget;
        stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
      }}>
      <div className="mx-auto flex min-h-full max-w-3xl flex-col gap-7">
        {loading && <Spinner />}
        {!loading && messages.length === 0 && <EmptyState />}
        {messages.map((m, i) => (
          <MessageItem key={i} message={m} streaming={busy && i === messages.length - 1} />
        ))}
        {error && <p className="rounded-xl border border-danger px-3.5 py-2.5 text-[13px] text-danger" role="alert">{error}</p>}
      </div>
    </div>
  );
}