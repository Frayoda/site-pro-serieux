import type { Metadata } from "next";
import { LegalPage, LegalSection } from "@/components/LegalPage";
import { getCompanyName, getContactEmail, LEGAL_PLACEHOLDERS } from "@/lib/site";

export const metadata: Metadata = {
  title: "Mentions légales",
  description: "Mentions légales du site. Certaines informations juridiques restent à compléter avant mise en ligne.",
  robots: { index: true, follow: true },
};

export default function MentionsLegalesPage() {
  const company = getCompanyName();

  return (
    <LegalPage
      title="Mentions légales"
      intro="Les champs entre crochets sont des placeholders. Remplacez-les par vos informations juridiques réelles avant toute mise en production. Ce texte n'est pas un conseil juridique."
    >
      <LegalSection title="Éditeur du site">
        <p>
          Le site est édité par {LEGAL_PLACEHOLDERS.legalName}, {LEGAL_PLACEHOLDERS.legalForm}, au capital de{" "}
          {LEGAL_PLACEHOLDERS.capital}.
        </p>
        <p>Siège social : {LEGAL_PLACEHOLDERS.address}.</p>
        <p>
          {LEGAL_PLACEHOLDERS.rcs}. SIRET : {LEGAL_PLACEHOLDERS.siret}. TVA : {LEGAL_PLACEHOLDERS.vat}.
        </p>
        <p>Nom commercial affiché : {company}.</p>
      </LegalSection>

      <LegalSection title="Directeur de la publication">
        <p>{LEGAL_PLACEHOLDERS.publisher}.</p>
      </LegalSection>

      <LegalSection title="Contact">
        <p>Adresse e-mail : {getContactEmail()}.</p>
      </LegalSection>

      <LegalSection title="Hébergement">
        <p>
          {LEGAL_PLACEHOLDERS.hostName}, {LEGAL_PLACEHOLDERS.hostAddress}, {LEGAL_PLACEHOLDERS.hostContact}.
        </p>
      </LegalSection>

      <LegalSection title="Propriété intellectuelle">
        <p>
          L&apos;ensemble des éléments du site (textes, graphismes, logo, structure) est protégé. Toute reproduction non
          autorisée est interdite, sous réserve des exceptions prévues par la loi.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
