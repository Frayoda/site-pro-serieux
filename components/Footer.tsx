import Link from "next/link";
import { Logo } from "@/components/Logo";
import { getCompanyName, getContactEmail } from "@/lib/site";

export function Footer() {
  const year = new Date().getFullYear();
  const company = getCompanyName();
  const email = getContactEmail();

  return (
    <footer className="border-t border-night-line bg-black">
      <div className="mx-auto grid max-w-site gap-10 px-5 py-14 sm:px-8 md:grid-cols-3">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm font-semibold leading-6 text-ink-muted">
            Un parcours clair pour transmettre tes infos, avec un suivi interne numéroté.
          </p>
        </div>

        <div>
          <p className="neon-text text-xs font-black uppercase tracking-[0.16em] text-accent">Navigation</p>
          <ul className="mt-4 space-y-2 text-sm font-bold">
            <li>
              <Link className="text-ink-muted transition hover:text-accent" href="/#formulaire">
                Formulaire
              </Link>
            </li>
            <li>
              <Link className="text-ink-muted transition hover:text-accent" href="/politique-de-confidentialite">
                Politique de confidentialité
              </Link>
            </li>
            <li>
              <Link className="text-ink-muted transition hover:text-accent" href="/mentions-legales">
                Mentions légales
              </Link>
            </li>
            <li>
              <Link className="text-ink-muted transition hover:text-accent" href="/conditions-d-utilisation">
                Conditions d&apos;utilisation
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="neon-text text-xs font-black uppercase tracking-[0.16em] text-accent">Contact</p>
          <p className="mt-4 text-sm font-semibold text-ink-muted">{email}</p>
          <p className="mt-6 text-xs font-semibold leading-5 text-ink-faint">
            Les mentions juridiques de ce site contiennent des placeholders à compléter avant toute mise en
            production.
          </p>
        </div>
      </div>
      <div className="border-t border-night-line px-5 py-5 text-center text-xs font-bold text-ink-faint sm:px-8">
        © {year} {company}. Tous droits réservés.
      </div>
    </footer>
  );
}
