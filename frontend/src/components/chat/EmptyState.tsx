import { Icon } from "@/components/ui/Icon";

export function EmptyState() {
  return (
    <div className="empty">
      <span className="logo-mark large"><Icon name="logo" size={28} /></span>
      <h1>Ask your documents anything</h1>
      <p className="muted">Upload a PDF, wait for “ready”, then ask about it.</p>
    </div>
  );
}