import type { Source } from "@/lib/api";

export function SourceChip({ source }: { source: Source }) {
  return (
    <a className="inline-flex max-w-full items-center gap-2 rounded-full border border-line bg-surface py-1 pr-3 pl-1 text-xs transition hover:border-accent"
      href={`/api/documents/${source.document_id}/file#page=${source.page}`} target="_blank" rel="noreferrer">
      <b className="grid size-5 shrink-0 place-items-center rounded-full bg-soft text-accent">{source.n}</b>
      <span className="max-w-48 truncate">{source.filename}</span>
      <small className="shrink-0 text-dim">p. {source.page}</small>
    </a>
  );
}