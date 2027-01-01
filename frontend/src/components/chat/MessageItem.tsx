import { LogoMark } from "@/components/ui/Logo";
import { ui } from "@/components/ui/styles";
import type { Message } from "@/lib/api";
import { Markdown } from "./Markdown";
import { SourceChip } from "./SourceChip";

export function MessageItem({ message, streaming }: { message: Message; streaming: boolean }) {
  return (
    <article className="grid animate-rise grid-cols-1 gap-4">
      <p className="max-w-[85%] justify-self-end rounded-2xl rounded-br-sm bg-linear-to-br from-accent to-accent-2 px-4 py-2.5 text-white whitespace-pre-wrap wrap-anywhere">
        {message.question}
      </p>
      <div className="flex items-start gap-3">
        <LogoMark size={16} />
        <div className="grid min-w-0 flex-1 grid-cols-1 gap-3 pt-1">
          {message.answer ? (
            <Markdown>{message.answer}</Markdown>
          ) : streaming ? (
            <span className="flex gap-1 py-2" aria-label="Thinking">
              {["", "[animation-delay:150ms]", "[animation-delay:300ms]"].map((delay) => (
                <i key={delay} className={`size-1.5 animate-bounce rounded-full bg-dim ${delay}`} />
              ))}
            </span>
          ) : (
            <p className={ui.muted}>No answer received.</p>
          )}
          <div className="flex flex-wrap gap-2">
            {message.sources.map((s) => <SourceChip key={s.n} source={s} />)}
          </div>
        </div>
      </div>
    </article>
  );
}