import type { Metadata } from "next";
import { LegalPage, LegalSection } from "@/components/LegalPage";
import { FIRST_STEP_TEXT } from "@/lib/form-copy";
import { getCompanyName, getContactEmail, getDpoEmail, LEGAL_PLACEHOLDERS } from "@/lib/site";

export const metadata: Metadata = {
  title: "Politique de confidentialité",
  description: "Politique de confidentialité du formulaire. Les placeholders juridiques doivent être complétés avant mise en ligne.",
};

export default function PrivacyPage() {
  const company = getCompanyName();

  return (
    <LegalPage
      title="Politique de confidentialité"
      intro="Ce document décrit le traitement des données personnelles collectées via le formulaire. Les mentions entre crochets doivent être remplacées par vos informations réelles. Ce texte n'est pas un conseil juridique et ne constitue pas une garantie de conformité."
    >
      <LegalSection title="Responsable de traitement">
        <p>
          {LEGAL_PLACEHOLDERS.legalName}, {LEGAL_PLACEHOLDERS.address}. Nom commercial : {company}. Contact :{" "}
          {getContactEmail()}.
        </p>
      </LegalSection>

      <LegalSection title="Données collectées">
        <p>Le formulaire collecte uniquement :</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>{FIRST_STEP_TEXT} ;</li>
          <li>prénom ;</li>
          <li>nom de famille ;</li>
          <li>numéro de téléphone ;</li>
          <li>opérateur téléphonique ;</li>
          <li>la date et l&apos;heure du consentement ;</li>
          <li>la version de la politique acceptée ;</li>
          <li>un identifiant technique et un numéro de soumission ;</li>
          <li>un hachage de l&apos;adresse IP, utilisé pour limiter les abus, et non l&apos;adresse IP en clair.</li>
        </ul>
      </LegalSection>

      <LegalSection title="Finalité">
        <p>
          Ces informations sont utilisées afin de {LEGAL_PLACEHOLDERS.purpose}. Elles sont également transmises à un
          salon Discord interne réservé à l&apos;équipe, via un webhook côté serveur.
        </p>
      </LegalSection>

      <LegalSection title="Base juridique">
        <p>
          Le traitement repose sur votre consentement, recueilli par une case non cochée par défaut. Vous pouvez
          retirer ce consentement à tout moment en écrivant à {getDpoEmail()}.
        </p>
      </LegalSection>

      <LegalSection title="Durée de conservation">
        <p>{LEGAL_PLACEHOLDERS.retention}. Au-delà, les données sont supprimées ou anonymisées, sauf obligation légale contraire.</p>
      </LegalSection>

      <LegalSection title="Destinataires">
        <p>
          L&apos;accès est limité aux membres habilités de l&apos;équipe. Les prestataires techniques (hébergeur, base de
          données, Discord pour la notification interne) peuvent traiter les données pour le compte du responsable,
          dans la limite de leurs fonctions.
        </p>
      </LegalSection>

      <LegalSection title="Transferts">
        <p>
          [À COMPLÉTER : indiquer si des transferts hors Union européenne ont lieu, par exemple via Discord ou
          l&apos;hébergeur, et les garanties prévues.]
        </p>
      </LegalSection>

      <LegalSection title="Vos droits">
        <p>
          Vous pouvez demander l&apos;accès, la rectification, l&apos;effacement, la limitation, la portabilité le cas échéant,
          et introduire une réclamation auprès de la CNIL. Pour exercer vos droits : {getDpoEmail()}.
        </p>
      </LegalSection>

      <LegalSection title="Sécurité">
        <p>
          Le site utilise HTTPS en production, une validation serveur, un rate limiting, et ne place aucun secret
          Discord dans le navigateur. Aucune mesure technique n&apos;élimine totalement le risque.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
