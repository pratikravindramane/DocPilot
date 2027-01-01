import { useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { Modal } from "@/components/ui/Modal";
import { ui } from "@/components/ui/styles";
import { api, type Workspace } from "@/lib/api";

type Props = {
  workspaces: Workspace[];
  workspace: string;
  onSelect: (id: string) => void;
  reload: () => Promise<void>;
};

export function WorkspaceSwitcher({ workspaces, workspace, onSelect, reload }: Props) {
  const [dialog, setDialog] = useState<"create" | "invite" | null>(null);

  async function create(name: string) {
    const response = await api("/workspaces", undefined, { method: "POST", body: JSON.stringify({ name }) });
    const created = await response.json();
    await reload();
    onSelect(created.id);
  }

  async function invite(email: string) {
    await api(`/workspaces/${workspace}/members`, undefined, { method: "POST", body: JSON.stringify({ email }) });
  }

  return (
    <section className="grid gap-2">
      <select className={ui.input} value={workspace} onChange={(e) => onSelect(e.target.value)} aria-label="Workspace">
        {workspaces.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
      </select>
      <div className="grid grid-cols-2 gap-2">
        <button className={ui.btn} onClick={() => setDialog("create")}><Icon name="plus" size={16} /> New</button>
        <button className={ui.btn} onClick={() => setDialog("invite")}><Icon name="users" size={16} /> Invite</button>
      </div>
      {dialog === "create" && (
        <Modal title="New workspace" confirmLabel="Create" field={{ label: "Workspace name" }}
          onConfirm={create} onClose={() => setDialog(null)} />
      )}
      {dialog === "invite" && (
        <Modal title="Invite a member" description="They need a registered account." confirmLabel="Add member"
          field={{ label: "Email", type: "email" }} onConfirm={invite} onClose={() => setDialog(null)} />
      )}
    </section>
  );
}