import type { Metadata } from "next";
import { LegalPage, LegalSection } from "@/components/LegalPage";
import { getCompanyName, getContactEmail, LEGAL_PLACEHOLDERS } from "@/lib/site";

export const metadata: Metadata = {
  title: "Conditions d'utilisation",
  description: "Conditions d'utilisation du site. Les placeholders juridiques doivent être complétés avant mise en ligne.",
};

export default function TermsPage() {
  const company = getCompanyName();

  return (
    <LegalPage
      title="Conditions d'utilisation"
      intro="Ces conditions décrivent l'usage du site. Les champs entre crochets sont à compléter. Ce document n'est pas un conseil juridique."
    >
      <LegalSection title="Objet">
        <p>
          Le site {company} permet de transmettre des informations de contact afin que l&apos;équipe puisse traiter une
          demande. L&apos;éditeur est {LEGAL_PLACEHOLDERS.legalName}.
        </p>
      </LegalSection>

      <LegalSection title="Usage loyal">
        <p>
          Vous vous engagez à fournir des informations exactes, à ne pas usurper l&apos;identité d&apos;un tiers, et à ne pas
          utiliser le formulaire de façon automatisée, abusive ou frauduleuse.
        </p>
      </LegalSection>

      <LegalSection title="Disponibilité">
        <p>
          Le formulaire peut être désactivé temporairement. Le site est fourni en l&apos;état, sans garantie d&apos;accessibilité
          continue.
        </p>
      </LegalSection>

      <LegalSection title="Contact">
        <p>{getContactEmail()}.</p>
      </LegalSection>

      <LegalSection title="Droit applicable">
        <p>[À COMPLÉTER : droit applicable et juridiction compétente, selon votre situation réelle.]</p>
      </LegalSection>
    </LegalPage>
  );
}
