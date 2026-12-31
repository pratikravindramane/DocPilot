import { Icon } from "@/components/ui/Icon";
import type { Message } from "@/lib/api";
import { SourceChip } from "./SourceChip";
import { Markdown } from "./Markdown";
export function MessageItem({
  message,
  streaming,
}: {
  message: Message;
  streaming: boolean;
}) {
  return (
    <article className="message">
      <p className="question">{message.question}</p>
      <div className="reply">
        <span className="logo-mark">
          <Icon name="logo" size={16} />
        </span>
        <div>
          {message.answer ? (
            <Markdown>{message.answer}</Markdown>
          ) : streaming ? (
            <span className="typing" aria-label="Thinking">
              <i />
              <i />
              <i />
            </span>
          ) : (
            <p className="muted">No answer received.</p>
          )}
          <div className="sources">
            {message.sources.map((s) => (
              <SourceChip key={s.n} source={s} />
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}
