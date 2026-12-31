import { useCallback, useEffect, useState } from "react";
import { api, ApiError, type Workspace } from "@/lib/api";

export function useWorkspaces() {
  const [workspaces, setWorkspaces] = useState<Workspace[] | null>(null);
  const [signedOut, setSignedOut] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setError("");
    try {
      setWorkspaces(await (await api("/workspaces")).json());
      setSignedOut(false);
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) setSignedOut(true);
      else setError("The server is waking up. Try again in a minute.");
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  const signOut = () => {
    setWorkspaces(null);
    setSignedOut(true);
  };

  return { workspaces, signedOut, error, load, signOut };
}