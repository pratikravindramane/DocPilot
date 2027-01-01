"use client";

import { useEffect, useState } from "react";
import { LogoMark } from "@/components/ui/Logo";

const answer = "Refunds are accepted within 30 days of purchase, with the original receipt [1].";

/** A looping, made-up example that shows how a cited answer streams in. */
export function DemoChat() {
  const [length, setLength] = useState(0);

  useEffect(() => {
    // The extra 80 ticks keep the finished answer on screen before restarting.
    const timer = setInterval(() => setLength((n) => (n + 1) % (answer.length + 80)), 40);
    return () => clearInterval(timer);
  }, []);

  const done = length >= answer.length;

  return (
    <div className="animate-float rounded-3xl border border-line bg-surface p-5 shadow-2xl shadow-accent/20" aria-label="Example answer">
      <p className="mb-4 text-[11px] font-semibold uppercase tracking-widest text-dim">Example</p>
      <p className="ml-auto w-fit rounded-2xl rounded-br-sm bg-linear-to-br from-accent to-accent-2 px-4 py-2 text-sm text-white">
        What is the refund policy?
      </p>
      <div className="mt-4 flex items-start gap-3">
        <LogoMark size={16} />
        <div className="min-h-32 text-sm leading-relaxed">
          <p>
            {answer.slice(0, length)}
            {!done && <span className="ml-0.5 inline-block h-4 w-1.5 animate-pulse bg-accent align-middle" />}
          </p>
          <span className={`mt-3 inline-block rounded-full border border-line px-3 py-1 text-xs transition ${done ? "opacity-100" : "opacity-0"}`}>
            <b className="text-accent">1</b> policy.pdf · p. 4
          </span>
        </div>
      </div>
    </div>
  );
}