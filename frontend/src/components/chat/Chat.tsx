import { useChat } from "@/hooks/useChat";
import { Composer } from "./Composer";
import { MessageList } from "./MessageList";

export function Chat({ workspace }: { workspace: string }) {
  const { messages, loading, busy, error, send } = useChat(workspace);

  return (
    <>
      <MessageList messages={messages} loading={loading} busy={busy} error={error} />
      <Composer disabled={busy || loading} onSend={send} />
    </>
  );
}