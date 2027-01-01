import { useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { Spinner } from "@/components/ui/Spinner";
import { ui } from "@/components/ui/styles";

export function UploadZone({ uploading, onFile }: { uploading: boolean; onFile: (file: File) => void }) {
  const [dragging, setDragging] = useState(false);
  const pick = (files: FileList | null) => {
    if (files?.[0] && !uploading) onFile(files[0]);
  };

  return (
    <label
      className={`relative grid cursor-pointer justify-items-center gap-1 rounded-2xl border-[1.5px] border-dashed p-4 text-center transition focus-within:border-accent hover:border-accent hover:bg-soft ${dragging ? "border-accent bg-soft" : "border-line"}`}
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => { e.preventDefault(); setDragging(false); pick(e.dataTransfer.files); }}>
      {uploading ? <Spinner /> : <Icon name="upload" size={22} />}
      <strong className="text-sm">{uploading ? "Uploading…" : "Upload PDF"}</strong>
      <span className={ui.muted}>Click or drop a file here</span>
      <input type="file" accept="application/pdf" className="sr-only" disabled={uploading}
        onChange={(e) => { pick(e.target.files); e.target.value = ""; }} />
    </label>
  );
}