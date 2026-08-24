import Link from "next/link";

export function Hero() {
  return (
    <section id="accueil" className="relative overflow-hidden">
      <div className="mx-auto max-w-xl px-5 pb-6 pt-10 sm:px-8 sm:pt-16">
        <h1 className="text-[2.15rem] font-black leading-[1.12] tracking-tight text-white sm:text-5xl">
          Une expérience simple, rapide et sécurisée
        </h1>
        <p className="mt-4 max-w-md text-base font-semibold leading-7 text-ink-muted">
          Réponds à 5 questions. On enregistre, on numérote, et l’équipe reçoit ta demande.
        </p>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/#formulaire"
            className="inline-flex items-center justify-center rounded-full bg-accent px-6 py-3.5 text-sm font-extrabold text-black neon-btn transition hover:bg-accent-hover"
          >
            Commencer
          </Link>
          <Link
            href="/politique-de-confidentialite"
            className="inline-flex items-center justify-center rounded-full px-6 py-3.5 text-sm font-bold text-ink-muted hover:text-white"
          >
            Confidentialité
          </Link>
        </div>
      </div>
    </section>
  );
}
