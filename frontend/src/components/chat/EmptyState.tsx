import { LogoMark } from "@/components/ui/Logo";
import { ui } from "@/components/ui/styles";

export function EmptyState() {
  return (
    <div className="m-auto grid justify-items-center gap-2.5 text-center">
      <LogoMark size={34} />
      <h1 className="text-2xl font-bold tracking-tight">Ask your documents anything</h1>
      <p className={ui.muted}>Upload a PDF, wait for “ready”, then ask about it.</p>
    </div>
  );
}