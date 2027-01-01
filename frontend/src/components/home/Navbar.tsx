import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { ui } from "@/components/ui/styles";

const links = [["Features", "#features"], ["How it works", "#how"], ["Stack", "#stack"], ["Build story", "#story"]];

export function Navbar() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-bg/80 backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <Link href="/"><Logo /></Link>
        <div className="hidden gap-7 text-sm text-dim md:flex">
          {links.map(([label, href]) => <a key={href} href={href} className="hover:text-ink">{label}</a>)}
        </div>
        <Link href="/app" className={ui.primary}>Open app</Link>
      </nav>
    </header>
  );
}