import Link from "next/link";
import { DocumentPanel } from "@/components/documents/DocumentPanel";
import { Icon } from "@/components/ui/Icon";
import { Logo } from "@/components/ui/Logo";
import { ui } from "@/components/ui/styles";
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
    <aside className={`fixed inset-y-0 left-0 z-20 flex min-h-0 w-[min(300px,85vw)] flex-col gap-4 border-r border-line bg-surface p-4 transition-all md:visible md:static md:w-auto md:translate-x-0 ${open ? "visible translate-x-0" : "invisible -translate-x-full"}`}>
      <Link href="/"><Logo /></Link>
      <WorkspaceSwitcher {...switcher} />
      <DocumentPanel key={switcher.workspace} workspace={switcher.workspace} />
      <button className={ui.btn} onClick={logout}>
        <Icon name="logout" /> Log out
      </button>
    </aside>
  );
}