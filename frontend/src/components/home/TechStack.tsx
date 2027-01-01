import { stack } from "./content";
import { Reveal } from "./Reveal";
import { Section } from "./Section";

export function TechStack() {
  return (
    <Section id="stack" title="Built with" subtitle="Designed to run entirely on free tiers.">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stack.map((group, i) => (
          <Reveal key={group.layer} delay={i * 100}>
            <div className="h-full rounded-2xl border border-line bg-surface p-5">
              <h3 className="mb-3 text-sm font-semibold">{group.layer}</h3>
              <ul className="flex flex-wrap gap-2">
                {group.items.map((item) => (
                  <li key={item} className="rounded-full bg-soft px-3 py-1 text-xs">{item}</li>
                ))}
              </ul>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}