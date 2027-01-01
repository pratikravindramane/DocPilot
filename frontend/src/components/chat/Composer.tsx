import { useState } from "react";
import { Icon } from "@/components/ui/Icon";

export function Composer({ disabled, onSend }: { disabled: boolean; onSend: (q: string) => void }) {
  const [question, setQuestion] = useState("");

  function submit() {
    const asked = question.trim();
    if (!asked || disabled) return;
    setQuestion("");
    onSend(asked);
  }

  return (
    <form className="px-4 pt-2 pb-3.5" onSubmit={(e) => { e.preventDefault(); submit(); }}>
      <div className="mx-auto flex max-w-3xl items-end gap-2 rounded-2xl border border-line bg-surface p-2 shadow-lg focus-within:border-accent">
        <textarea rows={1} value={question} maxLength={1000} aria-label="Question"
          placeholder="Ask about your documents"
          className="field-sizing-content max-h-40 min-w-0 flex-1 resize-none bg-transparent px-2 py-1.5 outline-none"
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              submit();
            }
          }} />
        <button className="grid size-10 shrink-0 place-items-center rounded-xl bg-linear-to-br from-accent to-accent-2 text-white disabled:opacity-50"
          disabled={disabled || !question.trim()} aria-label="Ask">
          <Icon name="send" />
        </button>
      </div>
      <p className="mt-1.5 hidden text-center text-[11px] text-dim md:block">Enter to send · Shift + Enter for a new line</p>
    </form>
  );
}