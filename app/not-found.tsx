import Link from "next/link";

export default function NotFound() {
  return (
    <section className="mx-auto max-w-site px-5 py-24 sm:px-8">
      <p className="text-xs font-black uppercase tracking-[0.2em] text-accent">Erreur 404</p>
      <h1 className="mt-4 text-4xl font-black text-white">Page introuvable</h1>
      <p className="mt-4 max-w-md text-sm font-semibold leading-6 text-ink-muted">
        Cette page n&apos;existe pas ou a été déplacée.
      </p>
      <Link href="/" className="mt-8 inline-flex rounded-full bg-accent px-5 py-3 text-sm font-extrabold text-black hover:bg-accent-hover">
        Retour à l&apos;accueil
      </Link>
    </section>
  );
}
