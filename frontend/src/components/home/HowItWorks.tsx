"use client";

import { useEffect, useState } from "react";
import { pipelines } from "./content";
import { Section } from "./Section";

export function HowItWorks() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setActive((n) => (n + 1) % 4), 1600);
    return () => clearInterval(timer);
  }, []);

  return (
    <Section id="how" title="How it works" subtitle="Two pipelines: one prepares documents, one answers questions.">
      <div className="grid gap-10">
        {pipelines.map((p) => (
          <div key={p.name}>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-widest text-accent">{p.name}</h3>
            <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {p.steps.map(([title, text], i) => (
                <li key={title}
                  className={`rounded-2xl border p-5 transition duration-500 ${active === i ? "-translate-y-1 border-accent bg-surface shadow-xl shadow-accent/15" : "border-line bg-surface/50"}`}>
                  <span className={`mb-3 grid size-7 place-items-center rounded-full text-xs font-bold transition ${active === i ? "bg-accent text-white" : "bg-soft text-dim"}`}>
                    {i + 1}
                  </span>
                  <h4 className="font-semibold">{title}</h4>
                  <p className="mt-1 text-sm text-dim">{text}</p>
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
    </Section>
  );
}