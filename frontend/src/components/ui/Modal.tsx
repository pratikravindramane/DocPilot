import { useEffect, useRef, useState } from "react";
import { errorText } from "@/lib/errors";
import { ui } from "./styles";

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
    <dialog ref={ref} onClose={onClose}
      className="m-auto w-[min(400px,calc(100%-32px))] rounded-2xl border border-line bg-surface p-6 text-ink shadow-2xl backdrop:bg-black/50 backdrop:backdrop-blur-sm">
      <form onSubmit={submit} className="grid gap-3.5 wrap-anywhere">
        <h3 className="font-semibold">{title}</h3>
        {description && <p className={ui.muted}>{description}</p>}
        {field && (
          <label className={ui.field}>
            {field.label}
            <input className={ui.input} type={field.type ?? "text"} value={value} autoFocus required
              onChange={(e) => setValue(e.target.value)} />
          </label>
        )}
        {error && <p className={ui.error}>{error}</p>}
        <div className="flex justify-end gap-2">
          <button type="button" className={ui.btn} onClick={onClose}>Cancel</button>
          <button className={danger ? ui.danger : ui.primary} disabled={busy}>
            {busy ? "Please wait…" : confirmLabel}
          </button>
        </div>
      </form>
    </dialog>
  );
}