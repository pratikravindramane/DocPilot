import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { ui } from "@/components/ui/styles";
import { useDocuments } from "@/hooks/useDocuments";
import type { Doc } from "@/lib/api";
import { DocumentItem } from "./DocumentItem";
import { UploadZone } from "./UploadZone";

export function DocumentPanel({ workspace }: { workspace: string }) {
  const { docs, error, uploading, upload, remove } = useDocuments(workspace);
  const [deleting, setDeleting] = useState<Doc | null>(null);

  return (
    <section className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto *:shrink-0">
      <UploadZone uploading={uploading} onFile={upload} />
      {error && <p className={ui.error} role="alert">{error}</p>}
      <h4 className="text-xs font-semibold uppercase tracking-widest text-dim">
        Documents <span className="ml-1 rounded-full bg-soft px-2 py-0.5">{docs.length}</span>
      </h4>
      {docs.length === 0 && <p className={ui.muted}>No documents yet.</p>}
      <ul className="grid grid-cols-1 gap-1.5">
        {docs.map((d) => <DocumentItem key={d.id} doc={d} onDelete={() => setDeleting(d)} />)}
      </ul>
      {deleting && (
        <Modal title="Delete document?" description={deleting.filename} confirmLabel="Delete" danger
          onConfirm={() => remove(deleting.id)} onClose={() => setDeleting(null)} />
      )}
    </section>
  );
}