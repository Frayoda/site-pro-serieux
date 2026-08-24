import type { ReactNode } from "react";

export function LegalPage({
  title,
  intro,
  children,
}: {
  title: string;
  intro: string;
  children: ReactNode;
}) {
  return (
    <article className="mx-auto max-w-3xl px-5 py-16 sm:px-8 sm:py-24">
      <p className="text-xs font-black uppercase tracking-[0.2em] text-accent">Information juridique</p>
      <h1 className="mt-4 text-4xl font-black text-white">{title}</h1>
      <p className="mt-5 text-sm font-semibold leading-7 text-ink-muted">{intro}</p>
      <div className="prose-legal mt-10 space-y-8 text-sm font-semibold leading-7 text-ink-muted">{children}</div>
    </article>
  );
}

export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="text-2xl font-black text-white">{title}</h2>
      <div className="mt-3 space-y-3">{children}</div>
    </section>
  );
}
