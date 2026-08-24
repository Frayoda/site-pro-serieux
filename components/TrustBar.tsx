const ITEMS = [
  { value: "5", label: "étapes rapides" },
  { value: "100%", label: "côté sécurisé" },
];

export function TrustBar() {
  return (
    <section className="mx-auto max-w-xl px-5 pb-6 sm:px-8">
      <div className="grid grid-cols-2 gap-3">
        {ITEMS.map((item) => (
          <article key={item.label} className="neon-stat rounded-[24px] bg-night-card px-4 py-5 text-center">
            <p className="neon-text text-3xl font-black text-accent sm:text-4xl">{item.value}</p>
            <p className="mt-1 text-xs font-bold text-ink-muted sm:text-sm">{item.label}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
