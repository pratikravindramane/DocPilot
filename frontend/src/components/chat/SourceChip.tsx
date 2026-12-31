import type { Source } from "@/lib/api";

export function SourceChip({ source }: { source: Source }) {
  return (
    <a className="chip" href={`/api/documents/${source.document_id}/file#page=${source.page}`}
      target="_blank" rel="noreferrer">
      <b>{source.n}</b>
      <span>{source.filename}</span>
      <small>p. {source.page}</small>
    </a>
  );
}