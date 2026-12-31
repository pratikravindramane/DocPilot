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
    <form className="composer" onSubmit={(e) => { e.preventDefault(); submit(); }}>
      <div className="composer-box">
        <textarea rows={1} value={question} maxLength={1000} aria-label="Question"
          placeholder="Ask about your documents"
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              submit();
            }
          }} />
        <button className="send" disabled={disabled || !question.trim()} aria-label="Ask">
          <Icon name="send" />
        </button>
      </div>
      <p className="muted hint">Enter to send · Shift + Enter for a new line</p>
    </form>
  );
}