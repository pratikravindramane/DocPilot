"use client";

import { AuthForm } from "@/components/auth/AuthForm";
import { AppShell } from "@/components/layout/AppShell";
import { LoadingScreen } from "@/components/ui/LoadingScreen";
import { useWorkspaces } from "@/hooks/useWorkspaces";

export default function AppPage() {
  const { workspaces, signedOut, error, load, signOut } = useWorkspaces();

  if (signedOut) return <AuthForm onDone={load} />;
  if (!workspaces) return <LoadingScreen error={error} onRetry={load} />;
  return <AppShell workspaces={workspaces} reload={load} onLogout={signOut} />;
}