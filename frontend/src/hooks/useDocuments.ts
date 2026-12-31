import { useCallback, useEffect, useState } from "react";
import { api, type Doc } from "@/lib/api";
import { errorText } from "@/lib/errors";

export function useDocuments(workspace: string) {
  const [docs, setDocs] = useState<Doc[]>([]);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);

  const load = useCallback(async () => {
    try {
      setDocs(await (await api("/documents", workspace)).json());
    } catch (e) {
      setError(errorText(e));
    }
  }, [workspace]);

  const pending = docs.some((d) => d.status === "queued" || d.status === "processing");

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
    if (!pending) return;
    const timer = setInterval(load, 3000);
    return () => clearInterval(timer);
  }, [load, pending]);

  async function upload(file: File) {
    setError("");
    // Drag and drop skips the input's "accept" filter, so check here too.
    if (!file.name.toLowerCase().endsWith(".pdf")) return setError("Only PDF files are supported.");
    setUploading(true);
    const body = new FormData();
    body.set("file", file);
    try {
      await api("/documents", workspace, { method: "POST", body });
      await load();
    } catch (e) {
      setError(errorText(e));
    } finally {
      setUploading(false);
    }
  }

  async function remove(id: string) {
    setError("");
    try {
      await api(`/documents/${id}`, workspace, { method: "DELETE" });
      await load();
    } catch (e) {
      setError(errorText(e));
    }
  }

  return { docs, error, uploading, upload, remove };
}