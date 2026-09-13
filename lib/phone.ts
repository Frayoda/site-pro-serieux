import { parsePhoneNumberFromString, type CountryCode } from "libphonenumber-js";
import { isFakePhone } from "@/lib/spam";

const DEFAULT_COUNTRY: CountryCode = "FR";

export type NormalizedPhone = {
  e164: string;
  international: string;
  national: string;
};

export function normalizePhone(raw: string): NormalizedPhone | null {
  const compact = raw.replace(/[\s().-]/g, "").trim();
  if (!compact) return null;

  const parsed =
    parsePhoneNumberFromString(compact, DEFAULT_COUNTRY) ??
    parsePhoneNumberFromString(raw, DEFAULT_COUNTRY);

  if (!parsed || !parsed.isValid()) {
    return null;
  }

  if (parsed.number.length < 8 || parsed.number.length > 16) {
    return null;
  }

  if (isFakePhone(parsed.number)) {
    return null;
  }

  return {
    e164: parsed.number,
    international: parsed.formatInternational(),
    national: parsed.formatNational(),
  };
}

export function isValidPhone(raw: string): boolean {
  return normalizePhone(raw) !== null;
}
