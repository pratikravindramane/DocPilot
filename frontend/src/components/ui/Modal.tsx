import { useEffect, useRef, useState } from "react";
import { errorText } from "@/lib/errors";

type Props = {
  title: string;
  description?: string;
  confirmLabel: string;
  danger?: boolean;
  field?: { label: string; type?: string };
  onConfirm: (value: string) => void | Promise<void>;
  onClose: () => void;
};

export function Modal({ title, description, confirmLabel, danger, field, onConfirm, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal();
  }, []);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (field && !value.trim()) return;
    setBusy(true);
    setError("");
    try {
      await onConfirm(value.trim());
      onClose();
    } catch (e) {
      setError(errorText(e));
      setBusy(false);
    }
  }

  return (
    <dialog ref={ref} className="modal" onClose={onClose}>
      <form onSubmit={submit}>
        <h3>{title}</h3>
        {description && <p className="muted">{description}</p>}
        {field && (
          <label className="field">
            {field.label}
            <input type={field.type ?? "text"} value={value} autoFocus required
              onChange={(e) => setValue(e.target.value)} />
          </label>
        )}
        {error && <p className="error">{error}</p>}
        <div className="modal-actions">
          <button type="button" className="btn" onClick={onClose}>Cancel</button>
          <button className={`btn ${danger ? "danger" : "primary"}`} disabled={busy}>
            {busy ? "Please wait…" : confirmLabel}
          </button>
        </div>
      </form>
    </dialog>
  );
}