export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!raw) return "http://localhost:3000";
  return raw.replace(/\/$/, "");
}

export function getCompanyName(): string {
  return process.env.NEXT_PUBLIC_COMPANY_NAME?.trim() || "Aurea";
}

export function getContactEmail(): string {
  return process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || "[À COMPLÉTER : contact@votre-domaine.fr]";
}

export function getDpoEmail(): string {
  return process.env.NEXT_PUBLIC_DPO_EMAIL?.trim() || "[À COMPLÉTER : dpo@votre-domaine.fr]";
}

export function isFormEnabled(): boolean {
  const value = process.env.FORM_ENABLED?.trim().toLowerCase();
  if (value === "false" || value === "0" || value === "off") return false;
  return true;
}

export function getPrivacyPolicyVersion(): string {
  return process.env.PRIVACY_POLICY_VERSION?.trim() || "1.0";
}

export function getRateLimitPerHour(): number {
  const parsed = Number(process.env.RATE_LIMIT_PER_HOUR);
  if (Number.isFinite(parsed) && parsed > 0 && parsed < 1000) return Math.floor(parsed);
  return 5;
}

export function getAdminLoginLimit(): number {
  const parsed = Number(process.env.ADMIN_LOGIN_LIMIT);
  if (Number.isFinite(parsed) && parsed > 0 && parsed < 100) return Math.floor(parsed);
  return 8;
}

export function requireAuthSecret(): string {
  const secret = process.env.AUTH_SECRET?.trim();
  if (!secret || secret.length < 32) {
    throw new Error("AUTH_SECRET manquant ou trop court (32 caractères minimum).");
  }
  return secret;
}

export const LEGAL_PLACEHOLDERS = {
  legalName: "SNAP GROUP SAS",
  legalForm: "SAS (société par actions simplifiée unipersonnelle)",
  capital: "100 €",
  rcs: "820 920 056 RCS Paris",
  siret: "820 920 056 00034",
  vat: "FR20 820 920 056",
  address: "18 rue d'Aguesseau, 75008 Paris, France",
  publisher: "Grégory Gazagne",
  hostName: "OVHcloud",
  hostAddress: "2 rue Kellermann, 59100 Roubaix, France",
  hostContact: "support@ovhcloud.com",
  retention: "12 mois", 
  purpose: "être recontacté par notre équipe au sujet de votre demande",
} as const;
