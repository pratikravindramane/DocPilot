import { Reveal } from "./Reveal";

type Props = { id: string; title: string; subtitle: string; children: React.ReactNode };

export function Section({ id, title, subtitle, children }: Props) {
  return (
    <section id={id} className="mx-auto max-w-6xl scroll-mt-20 px-5 py-20">
      <Reveal>
        <h2 className="text-3xl font-bold tracking-tight">{title}</h2>
        <p className="mt-2 mb-10 max-w-xl text-dim">{subtitle}</p>
      </Reveal>
      {children}
    </section>
  );
}