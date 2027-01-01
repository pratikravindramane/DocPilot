import { useState } from "react";
import { Chat } from "@/components/chat/Chat";
import { Icon } from "@/components/ui/Icon";
import { ui } from "@/components/ui/styles";
import type { Workspace } from "@/lib/api";
import { Sidebar } from "./Sidebar";

type Props = { workspaces: Workspace[]; reload: () => Promise<void>; onLogout: () => void };

export function AppShell({ workspaces, reload, onLogout }: Props) {
  const [workspace, setWorkspace] = useState(workspaces[0].id);
  const [menuOpen, setMenuOpen] = useState(false);
  const current = workspaces.find((w) => w.id === workspace);

  return (
    <div className="grid h-dvh grid-cols-1 grid-rows-1 md:grid-cols-[300px_1fr]">
      <Sidebar open={menuOpen} workspaces={workspaces} workspace={workspace}
        onSelect={setWorkspace} reload={reload} onLogout={onLogout} />
      {menuOpen && (
        <button className="fixed inset-0 z-10 bg-black/50 md:hidden" onClick={() => setMenuOpen(false)} aria-label="Close menu" />
      )}
      <main className="flex min-h-0 min-w-0 flex-col">
        <header className="flex min-h-14 items-center gap-2.5 border-b border-line px-5">
          <button className={`${ui.iconBtn} md:hidden`} onClick={() => setMenuOpen(true)} aria-label="Open menu">
            <Icon name="menu" />
          </button>
          <h2 className="truncate text-sm font-semibold">{current?.name}</h2>
        </header>
        {/* key resets the chat when the workspace changes */}
        <Chat key={workspace} workspace={workspace} />
      </main>
    </div>
  );
}