import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { ui } from "@/components/ui/styles";
import { AUTHOR, REPO_URL } from "./content";
import { DemoChat } from "./DemoChat";

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute -top-40 -left-32 size-[30rem] animate-pulse rounded-full bg-accent/20 blur-3xl" />
      <div className="pointer-events-none absolute -right-40 bottom-0 size-[28rem] animate-pulse rounded-full bg-accent-2/20 blur-3xl" />
      <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-5 py-20 lg:grid-cols-2 lg:py-28">
        <div className="animate-rise">
          <p className="mb-5 inline-block rounded-full border border-line bg-surface px-3 py-1 text-xs text-dim">
            A full-stack RAG project by {AUTHOR}
          </p>
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight sm:text-6xl">
            Ask your PDFs.
            <span className="block bg-linear-to-r from-accent to-accent-2 bg-clip-text text-transparent">See the page.</span>
          </h1>
          <p className="mt-5 max-w-lg text-lg text-dim">
            DocPilot lets teams upload PDFs, ask questions and get streamed answers that cite the exact page.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/app" className={ui.primary}>Try the live demo <Icon name="arrow" /></Link>
            <a href="#how" className={ui.btn}>See how it works</a>
            {REPO_URL && <a href={REPO_URL} target="_blank" rel="noreferrer" className={ui.btn}>GitHub</a>}
          </div>
        </div>
        <DemoChat />
      </div>
    </section>
  );
}