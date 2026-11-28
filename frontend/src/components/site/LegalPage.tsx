import type { ReactNode } from "react";

export type LegalSection = {
  id: string;
  title: string;
  body: ReactNode;
};

type Props = {
  title: string;
  updated: string;
  intro: string;
  sections: LegalSection[];
  other: { href: string; label: string };
};

export function LegalPage({ title, updated, intro, sections, other }: Props) {
  return (
    <main className="bg-[#050816] text-slate-300">
      <div className="mx-auto max-w-6xl px-5 pb-24 pt-32 sm:px-8 lg:pt-40">
        <header className="max-w-3xl">
          <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
            {title}
          </h1>
          <p className="mt-3 text-sm text-slate-400">Last updated: {updated}</p>
          <p className="mt-6 text-base leading-relaxed text-slate-300">{intro}</p>
        </header>

        <div className="mt-14 grid gap-12 lg:grid-cols-[240px_minmax(0,1fr)]">
          <nav
            aria-label="On this page"
            className="hidden self-start lg:sticky lg:top-28 lg:block"
          >
            <p className="mb-3 text-sm font-semibold text-white">On this page</p>
            <ul className="space-y-2 border-l border-white/10 text-sm">
              {sections.map((s, i) => (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    className="-ml-px block border-l border-transparent pl-4 text-slate-400 transition-colors hover:border-teal-400 hover:text-white focus-visible:border-teal-400 focus-visible:text-white focus-visible:outline-none"
                  >
                    {i + 1}. {s.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <article className="max-w-3xl space-y-12">
            {sections.map((s, i) => (
              <section key={s.id} id={s.id} className="scroll-mt-28">
                <h2 className="text-xl font-semibold text-white sm:text-2xl">
                  {i + 1}. {s.title}
                </h2>
                <div className="mt-4 space-y-4 leading-relaxed [&_a]:text-teal-300 [&_a:hover]:underline [&_li]:pl-1 [&_strong]:text-white [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6">
                  {s.body}
                </div>
              </section>
            ))}

            <p className="border-t border-white/10 pt-8 text-sm text-slate-400">
              Also read our <a className="text-teal-300 hover:underline" href={other.href}>{other.label}</a>.
            </p>
          </article>
        </div>
      </div>
    </main>
  );
}
