import { useState } from "react";
import { Chat } from "@/components/chat/Chat";
import { Icon } from "@/components/ui/Icon";
import type { Workspace } from "@/lib/api";
import { Sidebar } from "./Sidebar";

type Props = { workspaces: Workspace[]; reload: () => Promise<void>; onLogout: () => void };

export function AppShell({ workspaces, reload, onLogout }: Props) {
  const [workspace, setWorkspace] = useState(workspaces[0].id);
  const [menuOpen, setMenuOpen] = useState(false);
  const current = workspaces.find((w) => w.id === workspace);

  return (
    <div className="app">
      <Sidebar open={menuOpen} workspaces={workspaces} workspace={workspace}
        onSelect={setWorkspace} reload={reload} onLogout={onLogout} />
      {menuOpen && <button className="backdrop" onClick={() => setMenuOpen(false)} aria-label="Close menu" />}
      <main>
        <header className="topbar">
          <button className="icon-btn menu-btn" onClick={() => setMenuOpen(true)} aria-label="Open menu">
            <Icon name="menu" />
          </button>
          <h2>{current?.name}</h2>
        </header>
        {/* key resets the chat when the workspace changes */}
        <Chat key={workspace} workspace={workspace} />
      </main>
    </div>
  );
}