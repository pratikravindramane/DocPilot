import { journey } from "./content";
import { Reveal } from "./Reveal";
import { Section } from "./Section";

export function BuildStory() {
  return (
    <Section id="story" title="How I built it" subtitle="Small milestones, each one working before the next began.">
      <ol className="ml-3 border-l border-line">
        {journey.map((step, i) => (
          <li key={step.title} className="relative pb-8 pl-8 last:pb-0">
            <span className="absolute top-0 -left-3.5 grid size-7 place-items-center rounded-full bg-linear-to-br from-accent to-accent-2 text-xs font-bold text-white">
              {i + 1}
            </span>
            <Reveal>
              <h3 className="font-semibold">{step.title}</h3>
              <p className="mt-1 max-w-xl text-sm text-dim">{step.text}</p>
            </Reveal>
          </li>
        ))}
      </ol>
    </Section>
  );
}