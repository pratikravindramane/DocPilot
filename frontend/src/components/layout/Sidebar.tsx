import { DocumentPanel } from "@/components/documents/DocumentPanel";
import { Icon } from "@/components/ui/Icon";
import { Logo } from "@/components/ui/Logo";
import { WorkspaceSwitcher } from "@/components/workspace/WorkspaceSwitcher";
import { api, type Workspace } from "@/lib/api";
import { errorText } from "@/lib/errors";

type Props = {
  open: boolean;
  workspaces: Workspace[];
  workspace: string;
  onSelect: (id: string) => void;
  reload: () => Promise<void>;
  onLogout: () => void;
};

export function Sidebar({ open, onLogout, ...switcher }: Props) {
  async function logout() {
    try {
      await api("/auth/logout", undefined, { method: "POST" });
      onLogout();
    } catch (e) {
      window.alert(errorText(e));
    }
  }

  return (
    <aside className={open ? "sidebar open" : "sidebar"}>
      <Logo />
      <WorkspaceSwitcher {...switcher} />
      <DocumentPanel key={switcher.workspace} workspace={switcher.workspace} />
      <button className="btn logout" onClick={logout}>
        <Icon name="logout" /> Log out
      </button>
    </aside>
  );
}