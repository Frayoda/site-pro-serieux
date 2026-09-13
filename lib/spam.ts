const SPAM_EXTRA = /^(spam|test|asdf+|xxx+|aaa+|qwerty)$/i;
const SPAM_NAME = /discord|webhook|requetes?|reqêtes?/i;

export function isFakePhone(e164OrRaw: string): boolean {
  const digits = e164OrRaw.replace(/\D/g, "").replace(/^33/, "").replace(/^0/, "");
  if (digits.length < 8) return true;

  const unique = new Set(digits);
  if (unique.size <= 2) return true;
  if (/^(\d)\1+$/.test(digits)) return true;
  if (/^(\d{2})\1+$/.test(digits)) return true;

  return false;
}

export function isSpamText(value: string): boolean {
  const text = value.replace(/\s+/g, " ").trim();
  if (!text) return true;
  if (SPAM_EXTRA.test(text)) return true;
  if (SPAM_NAME.test(text)) return true;
  return false;
}

export function isSpamSubmission(input: {
  extraText: string;
  firstName: string;
  lastName: string;
  phone: string;
}): boolean {
  if (isFakePhone(input.phone)) return true;
  if (isSpamText(input.extraText)) return true;
  if (isSpamText(input.firstName) || isSpamText(input.lastName)) return true;
  return false;
}
