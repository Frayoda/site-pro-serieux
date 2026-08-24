"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Logo } from "@/components/Logo";

const NAV = [
  { href: "/#accueil", label: "Accueil" },
  { href: "/#formulaire", label: "Formulaire" },
  { href: "/politique-de-confidentialite", label: "Confidentialité" },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-colors duration-200 ${
        scrolled ? "border-night-line bg-night/90 backdrop-blur-md" : "border-transparent bg-night"
      }`}
    >
      <div className="mx-auto flex max-w-site items-center justify-between px-5 py-4 sm:px-8">
        <Link href="/" className="rounded-2xl" aria-label="Retour à l'accueil">
          <Logo />
        </Link>

        <nav className="hidden items-center gap-8 md:flex" aria-label="Navigation principale">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-bold text-ink-muted transition hover:text-accent"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden md:block">
          <Link
            href="/#formulaire"
            className="inline-flex items-center rounded-full bg-accent px-5 py-2.5 text-sm font-extrabold text-black neon-btn transition duration-200 hover:bg-accent-hover"
          >
            Commencer
          </Link>
        </div>

        <button
          type="button"
          className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border-2 border-night-line bg-night-raised md:hidden"
          aria-expanded={open}
          aria-controls="menu-mobile"
          aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
          onClick={() => setOpen((value) => !value)}
        >
          <span className="sr-only">Menu</span>
          <span className="flex flex-col gap-1.5">
            <span className={`h-[3px] w-5 rounded-full bg-accent transition ${open ? "translate-y-[5px] rotate-45" : ""}`} />
            <span className={`h-[3px] w-5 rounded-full bg-accent transition ${open ? "-translate-y-[4px] -rotate-45" : ""}`} />
          </span>
        </button>
      </div>

      {open ? (
        <div id="menu-mobile" className="border-t border-night-line bg-night px-5 py-6 md:hidden">
          <nav className="flex flex-col gap-4" aria-label="Navigation mobile">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-lg font-extrabold text-white"
                onClick={() => setOpen(false)}
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/#formulaire"
              className="mt-2 inline-flex items-center justify-center rounded-full bg-accent px-5 py-3 text-sm font-extrabold text-black neon-btn"
              onClick={() => setOpen(false)}
            >
              Commencer
            </Link>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
