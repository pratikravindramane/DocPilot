import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { useDocuments } from "@/hooks/useDocuments";
import type { Doc } from "@/lib/api";
import { DocumentItem } from "./DocumentItem";
import { UploadZone } from "./UploadZone";

export function DocumentPanel({ workspace }: { workspace: string }) {
  const { docs, error, uploading, upload, remove } = useDocuments(workspace);
  const [deleting, setDeleting] = useState<Doc | null>(null);

  return (
    <section className="documents">
      <UploadZone uploading={uploading} onFile={upload} />
      {error && <p className="error" role="alert">{error}</p>}
      <h4>Documents <span className="count">{docs.length}</span></h4>
      {docs.length === 0 && <p className="muted">No documents yet.</p>}
      <ul>
        {docs.map((d) => <DocumentItem key={d.id} doc={d} onDelete={() => setDeleting(d)} />)}
      </ul>
      {deleting && (
        <Modal title="Delete document?" description={deleting.filename} confirmLabel="Delete" danger
          onConfirm={() => remove(deleting.id)} onClose={() => setDeleting(null)} />
      )}
    </section>
  );
}