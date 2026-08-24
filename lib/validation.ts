import { z } from "zod";
import { OPERATOR_VALUES } from "@/lib/operators";
import { normalizePhone } from "@/lib/phone";

const NAME_PATTERN = /^[\p{L}\p{M}]+(?:[ '\u2019-][\p{L}\p{M}]+)*$/u;

function collapseSpaces(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

function isPlausibleName(value: string): boolean {
  if (value.length < 2 || value.length > 60) return false;
  if (!NAME_PATTERN.test(value)) return false;

  const letters = value.match(/\p{L}/gu) ?? [];
  if (letters.length < 2) return false;

  const unique = new Set(letters.map((letter) => letter.toLocaleLowerCase("fr-FR")));
  if (unique.size === 1 && letters.length >= 3) return false;

  if (/https?:\/\/|www\.|@|\d/i.test(value)) return false;

  return true;
}

const nameSchema = z
  .string({ required_error: "Ce champ est obligatoire." })
  .transform(collapseSpaces)
  .pipe(
    z
      .string()
      .min(2, "Saisissez au moins 2 caractères.")
      .max(60, "Ce champ est trop long.")
      .refine(isPlausibleName, {
        message: "Saisissez un nom valide, sans chiffres ni caractères spéciaux.",
      }),
  );

export const submissionInputSchema = z.object({
  extraText: z
    .string({ required_error: "Ce champ est obligatoire." })
    .transform(collapseSpaces)
    .pipe(
      z
        .string()
        .min(2, "Saisissez au moins 2 caractères.")
        .max(80, "Ce champ est trop long.")
        .refine((value) => !/https?:\/\/|www\./i.test(value), {
          message: "Saisissez une valeur valide.",
        }),
    ),
  firstName: nameSchema,
  lastName: nameSchema,
  phone: z
    .string({ required_error: "Le numéro de téléphone est obligatoire." })
    .transform(collapseSpaces)
    .pipe(
      z
        .string()
        .min(8, "Le numéro de téléphone est trop court.")
        .max(25, "Le numéro de téléphone est trop long.")
        .refine((value) => normalizePhone(value) !== null, {
          message: "Saisissez un numéro de téléphone valide, au format international si besoin.",
        }),
    ),
  operator: z.enum(OPERATOR_VALUES, {
    errorMap: () => ({ message: "Choisissez un opérateur dans la liste." }),
  }),
  consent: z.literal(true, {
    errorMap: () => ({
      message: "Vous devez accepter l'utilisation de vos informations pour continuer.",
    }),
  }),
  website: z
    .string()
    .optional()
    .transform((value) => value ?? "")
    .refine((value) => value.length === 0, {
      message: "Requête rejetée.",
    }),
});

export type SubmissionInput = z.infer<typeof submissionInputSchema>;

export function fieldErrorsFromZod(error: z.ZodError): Record<string, string> {
  const fields: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path[0];
    if (typeof key === "string" && !fields[key]) {
      fields[key] = issue.message;
    }
  }
  return fields;
}
