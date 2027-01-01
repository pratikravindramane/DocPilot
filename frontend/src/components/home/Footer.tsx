import Link from "next/link";
import { ui } from "@/components/ui/styles";
import { AUTHOR } from "./content";
import { Reveal } from "./Reveal";

export function Footer() {
  return (
    <footer className="px-5 pt-10 pb-8 text-center">
      <Reveal>
        <div className="mx-auto max-w-6xl rounded-3xl bg-linear-to-br from-accent to-accent-2 px-6 py-14 text-white">
          <h2 className="text-3xl font-bold tracking-tight">Try it with your own PDF</h2>
          <p className="mt-2 mb-6 text-white/80">Do not upload confidential files: free AI tiers may use the content.</p>
          <Link href="/app" className="inline-block rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-indigo-700 transition hover:-translate-y-0.5">
            Open DocPilot
          </Link>
        </div>
      </Reveal>
      <p className={`mt-8 ${ui.muted}`}>Designed and built by {AUTHOR}.</p>
    </footer>
  );
}