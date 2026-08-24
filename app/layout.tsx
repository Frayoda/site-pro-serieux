import type { Metadata, Viewport } from "next";
import { Nunito } from "next/font/google";
import { JsonLd } from "@/components/JsonLd";
import { getCompanyName, getSiteUrl } from "@/lib/site";
import "./globals.css";

const sans = Nunito({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
  weight: ["500", "600", "700", "800", "900"],
});

const company = getCompanyName();
const siteUrl = getSiteUrl();
const title = `${company} — Une expérience simple, rapide et sécurisée`;
const description =
  "Transmettez vos informations en toute confiance. Chaque demande est enregistrée, numérotée et transmise de façon sécurisée à notre équipe.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: title,
    template: `%s · ${company}`,
  },
  description,
  applicationName: company,
  authors: [{ name: company }],
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    type: "website",
    locale: "fr_FR",
    url: siteUrl,
    siteName: company,
    title,
    description,
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
  alternates: {
    canonical: siteUrl,
  },
};

export const viewport: Viewport = {
  themeColor: "#0a0a0a",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className={sans.variable}>
      <body className="min-h-screen bg-night font-sans text-ink antialiased">
        <JsonLd />
        <a
          href="#contenu"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:font-extrabold focus:text-black"
        >
          Aller au contenu
        </a>
        {children}
      </body>
    </html>
  );
}
