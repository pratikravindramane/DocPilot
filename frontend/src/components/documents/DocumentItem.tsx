import { Icon } from "@/components/ui/Icon";
import type { Doc } from "@/lib/api";

export function DocumentItem({ doc, onDelete }: { doc: Doc; onDelete: () => void }) {
  return (
    <li className="doc">
      <span className="doc-icon"><Icon name="logo" /></span>
      <div className="doc-info">
        <a href={`/api/documents/${doc.id}/file`} target="_blank" rel="noreferrer" title={doc.filename}>
          {doc.filename}
        </a>
        <span className={`badge ${doc.error ? "failed" : doc.status}`}>{doc.error ?? doc.status}</span>
      </div>
      <button className="icon-btn" onClick={onDelete} aria-label={`Delete ${doc.filename}`}>
        <Icon name="trash" size={16} />
      </button>
    </li>
  );
}