import { Icon } from "@/components/ui/Icon";
import { ui } from "@/components/ui/styles";
import type { Doc } from "@/lib/api";

const tones: Record<string, string> = {
  ready: "text-ok",
  queued: "text-warn",
  processing: "text-warn animate-pulse",
  failed: "text-danger",
};

export function DocumentItem({ doc, onDelete }: { doc: Doc; onDelete: () => void }) {
  return (
    <li className="flex items-center gap-2.5 rounded-xl border border-line p-2.5 hover:bg-soft">
      <span className="text-accent"><Icon name="logo" /></span>
      <div className="min-w-0 flex-1">
        <a className="block truncate text-[13px] font-medium" href={`/api/documents/${doc.id}/file`}
          target="_blank" rel="noreferrer" title={doc.filename}>
          {doc.filename}
        </a>
        <span className={`block text-[11px] font-semibold wrap-anywhere ${tones[doc.error ? "failed" : doc.status] ?? "text-dim"}`}>
          ● {doc.error ?? doc.status}
        </span>
      </div>
      <button className={ui.iconBtn} onClick={onDelete} aria-label={`Delete ${doc.filename}`}>
        <Icon name="trash" size={16} />
      </button>
    </li>
  );
}