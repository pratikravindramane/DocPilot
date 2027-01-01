import { Icon } from "@/components/ui/Icon";
import { features } from "./content";
import { Reveal } from "./Reveal";
import { Section } from "./Section";

export function Features() {
  return (
    <Section id="features" title="What it does" subtitle="Everything between dropping in a PDF and trusting the answer.">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((f, i) => (
          <Reveal key={f.title} delay={(i % 3) * 100}>
            <div className="h-full rounded-2xl border border-line bg-surface p-6 transition hover:-translate-y-1 hover:border-accent hover:shadow-xl hover:shadow-accent/10">
              <span className="mb-4 inline-grid size-10 place-items-center rounded-xl bg-soft text-accent">
                <Icon name={f.icon} size={20} />
              </span>
              <h3 className="font-semibold">{f.title}</h3>
              <p className="mt-1.5 text-sm text-dim">{f.text}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}