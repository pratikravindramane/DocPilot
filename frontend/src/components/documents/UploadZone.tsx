import { useState } from "react";
import { Icon } from "@/components/ui/Icon";

export function UploadZone({ uploading, onFile }: { uploading: boolean; onFile: (file: File) => void }) {
  const [dragging, setDragging] = useState(false);
  const pick = (files: FileList | null) => {
    if (files?.[0] && !uploading) onFile(files[0]);
  };

  return (
    <label className={dragging ? "upload dragging" : "upload"}
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => { e.preventDefault(); setDragging(false); pick(e.dataTransfer.files); }}>
      {uploading ? <span className="spinner" /> : <Icon name="upload" size={22} />}
      <strong>{uploading ? "Uploading…" : "Upload PDF"}</strong>
      <span className="muted">Click or drop a file here</span>
      <input type="file" accept="application/pdf" className="sr-only" disabled={uploading}
        onChange={(e) => { pick(e.target.files); e.target.value = ""; }} />
    </label>
  );
}