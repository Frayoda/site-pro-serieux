"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { FIRST_STEP_TEXT } from "@/lib/form-copy";
import { OPERATORS, OPERATOR_VALUES } from "@/lib/operators";
import { getCompanyName, getContactEmail, getDpoEmail, LEGAL_PLACEHOLDERS } from "@/lib/site";

type FieldKey = "extraText" | "firstName" | "lastName" | "phone" | "operator" | "consent";

type FormState = {
  extraText: string;
  firstName: string;
  lastName: string;
  phone: string;
  operator: string;
  consent: boolean;
  website: string;
};

const INITIAL: FormState = {
  extraText: "",
  firstName: "",
  lastName: "",
  phone: "",
  operator: "",
  consent: false,
  website: "",
};

const STEPS: Array<{
  key: "extraText" | "firstName" | "lastName" | "phone" | "operator";
  hint: string;
  title: string;
  placeholder?: string;
}> = [
  { key: "extraText", hint: `Étape 1 sur 5 — ${FIRST_STEP_TEXT}`, title: FIRST_STEP_TEXT },
  { key: "firstName", hint: "Étape 2 sur 5 — Ton prénom", title: "Entre ton prénom" },
  { key: "lastName", hint: "Étape 3 sur 5 — Ton nom", title: "Entre ton nom" },
  {
    key: "phone",
    hint: "Étape 4 sur 5 — Ton téléphone",
    title: "Entre ton numéro",
    placeholder: "+33 6 12 34 56 78",
  },
  { key: "operator", hint: "Étape 5 sur 5 — Ton opérateur", title: "Choisis ton opérateur" },
];

function validateStep(step: number, values: FormState): string | null {
  if (step === 0) {
    if (values.extraText.trim().length < 2) return "Saisis au moins 2 caractères.";
  }
  if (step === 1) {
    const value = values.firstName.trim();
    if (value.length < 2) return "Saisis au moins 2 caractères.";
  }
  if (step === 2) {
    const value = values.lastName.trim();
    if (value.length < 2) return "Saisis au moins 2 caractères.";
  }
  if (step === 3) {
    if (values.phone.trim().length < 8) return "Saisis un numéro de téléphone valide.";
  }
  if (step === 4) {
    if (!values.operator) return "Choisis un opérateur dans la liste.";
    if (!values.consent) return "Tu dois accepter l'utilisation de tes informations.";
  }
  return null;
}

export function SubmissionForm({ formEnabled }: { formEnabled: boolean }) {
  const company = getCompanyName();
  const [values, setValues] = useState<FormState>(INITIAL);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Partial<Record<FieldKey, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [successNumber, setSuccessNumber] = useState<number | null>(null);
  const [globalError, setGlobalError] = useState<string | null>(null);
  const lock = useRef(false);

  useEffect(() => {
    const el = document.getElementById(STEPS[step].key);
    el?.focus();
  }, [step]);

  const progress = useMemo(() => ((step + 1) / STEPS.length) * 100, [step]);
  const current = STEPS[step];

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setValues((currentValues) => ({ ...currentValues, [key]: value }));
    if (key !== "website") {
      setErrors((currentErrors) => ({ ...currentErrors, [key]: undefined }));
    }
  }

  function goNext() {
    const message = validateStep(step, values);
    if (message) {
      const key = step === 4 && !values.consent && values.operator ? "consent" : current.key;
      setErrors({ [key]: message });
      return;
    }
    setErrors({});
    setStep((value) => Math.min(value + 1, STEPS.length - 1));
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step < STEPS.length - 1) {
      goNext();
      return;
    }
    if (lock.current || submitting || !formEnabled) return;

    const message = validateStep(step, values);
    if (message) {
      const key = !values.consent ? "consent" : "operator";
      setErrors({ [key]: message });
      return;
    }

    lock.current = true;
    setSubmitting(true);
    setGlobalError(null);
    setErrors({});

    try {
      const response = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      const data = (await response.json().catch(() => null)) as
        | { success?: boolean; message?: string; fields?: Record<string, string>; submissionNumber?: number }
        | null;

      if (!response.ok || !data?.success) {
        if (data?.fields) {
          setErrors(data.fields as Partial<Record<FieldKey, string>>);
          if (data.fields.extraText) setStep(0);
          else if (data.fields.firstName) setStep(1);
          else if (data.fields.lastName) setStep(2);
          else if (data.fields.phone) setStep(3);
          else setStep(4);
        }
        setGlobalError(data?.message ?? "Une erreur est survenue.");
        lock.current = false;
        setSubmitting(false);
        return;
      }

      setSuccessNumber(data.submissionNumber ?? null);
      setValues(INITIAL);
      setStep(0);
    } catch {
      setGlobalError("Impossible d’envoyer le formulaire pour le moment.");
      lock.current = false;
    } finally {
      setSubmitting(false);
    }
  }

  if (!formEnabled) {
    return (
      <div className="card-cartoon">
        <h2 className="text-3xl font-black text-white">Formulaire indisponible</h2>
        <p className="mt-4 text-sm font-semibold leading-6 text-ink-muted">
          La collecte de demandes est temporairement désactivée. Réessaie plus tard ou contacte-nous à{" "}
          {getContactEmail()}.
        </p>
      </div>
    );
  }

  if (successNumber !== null) {
    return (
      <div className="card-cartoon" role="status">
        <p className="text-sm font-extrabold text-accent">C’est envoyé</p>
        <h2 className="mt-3 text-3xl font-black text-white">Informations envoyées avec succès.</h2>
        <p className="mt-4 text-sm font-semibold leading-6 text-ink-muted">
          Ta demande est enregistrée. Garde ce numéro si tu dois nous recontacter.
        </p>
        <p className="mt-6 inline-flex rounded-full bg-accent px-4 py-2 text-sm font-black text-black">
          Soumission #{successNumber}
        </p>
        <div className="mt-8">
          <button
            type="button"
            className="btn-ghost px-0"
            onClick={() => {
              lock.current = false;
              setSuccessNumber(null);
            }}
          >
            Envoyer une autre demande
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="card-cartoon">
      <div className="progress-track" aria-hidden="true">
        <div className="progress-bar" style={{ width: `${progress}%` }} />
      </div>
      <p className="neon-text mt-5 text-center text-sm font-extrabold text-accent">{current.hint}</p>
      <h2 className="mt-3 text-center text-[1.85rem] font-black leading-tight text-white sm:text-3xl">
        {current.title}
      </h2>

      <form className="mt-8 space-y-5" onSubmit={onSubmit} noValidate>
        <div className="honeypot">
          <label htmlFor="website">Site web</label>
          <input
            id="website"
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={values.website}
            onChange={(event) => update("website", event.target.value)}
          />
        </div>

        {current.key !== "operator" ? (
          <div>
            <label htmlFor={current.key} className="sr-only">
              {current.title}
            </label>
            <input
              id={current.key}
              name={current.key}
              type="text"
              className="input-field input-field-live text-center text-lg"
              value={values[current.key]}
              autoComplete={
                current.key === "firstName" ? "given-name" : current.key === "lastName" ? "family-name" : "tel"
              }
              inputMode={current.key === "phone" ? "tel" : undefined}
              placeholder={current.placeholder}
              aria-invalid={Boolean(errors[current.key as FieldKey])}
              aria-describedby={errors[current.key as FieldKey] ? `${current.key}-error` : undefined}
              onChange={(event) => update(current.key as FieldKey, event.target.value)}
            />
            {errors[current.key as FieldKey] ? (
              <p id={`${current.key}-error`} className="mt-3 text-center text-sm font-bold text-danger">
                {errors[current.key as FieldKey]}
              </p>
            ) : null}
          </div>
        ) : (
          <div>
            <label htmlFor="operator" className="sr-only">
              Opérateur téléphonique
            </label>
            <select
              id="operator"
              name="operator"
              className="input-field input-field-live appearance-none bg-[url('data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2212%22 height=%228%22 fill=%22none%22%3E%3Cpath d=%22M1 1.5 6 6.5 11 1.5%22 stroke=%22%23ffff00%22 stroke-width=%221.8%22 stroke-linecap=%22round%22/%3E%3C/svg%3E')] bg-[length:14px] bg-[right_1.1rem_center] bg-no-repeat pr-10 text-center"
              value={values.operator}
              aria-invalid={Boolean(errors.operator)}
              aria-describedby={errors.operator ? "operator-error" : undefined}
              onChange={(event) => update("operator", event.target.value)}
            >
              <option value="">Sélectionne un opérateur</option>
              {OPERATOR_VALUES.map((value) => (
                <option key={value} value={value}>
                  {OPERATORS[value]}
                </option>
              ))}
            </select>
            {errors.operator ? (
              <p id="operator-error" className="mt-3 text-center text-sm font-bold text-danger">
                {errors.operator}
              </p>
            ) : null}

            <div className="mt-5 rounded-[22px] bg-night-raised px-4 py-4">
              <label className="flex cursor-pointer items-start gap-3 text-sm font-semibold leading-6 text-ink-muted">
                <input
                  type="checkbox"
                  className="mt-1"
                  checked={values.consent}
                  onChange={(event) => update("consent", event.target.checked)}
                  aria-invalid={Boolean(errors.consent)}
                  aria-describedby={errors.consent ? "consent-error" : "consent-help"}
                />
                <span>
                  J&apos;accepte que mes informations soient utilisées afin de {LEGAL_PLACEHOLDERS.purpose}. Case non
                  cochée par défaut. Consulte la{" "}
                  <Link href="/politique-de-confidentialite" className="font-extrabold text-accent underline-offset-2 hover:underline">
                    politique de confidentialité
                  </Link>
                  .
                </span>
              </label>
              {errors.consent ? (
                <p id="consent-error" className="mt-2 text-sm font-bold text-danger">
                  {errors.consent}
                </p>
              ) : (
                <p id="consent-help" className="sr-only">
                  Consentement obligatoire pour envoyer le formulaire.
                </p>
              )}
            </div>
          </div>
        )}

        {globalError ? (
          <p className="rounded-[18px] bg-danger-soft px-4 py-3 text-center text-sm font-bold text-danger" role="alert">
            {globalError}
          </p>
        ) : null}

        <button type="submit" disabled={submitting} className="btn-neon">
          {submitting ? "Envoi en cours..." : step < STEPS.length - 1 ? "Continuer" : "Envoyer mes informations"}
        </button>

        {step > 0 ? (
          <button
            type="button"
            className="btn-ghost w-full"
            onClick={() => {
              setErrors({});
              setGlobalError(null);
              setStep((value) => value - 1);
            }}
          >
            Retour
          </button>
        ) : null}

        <p className="text-center text-xs font-semibold leading-5 text-ink-faint">
          {company} collecte {FIRST_STEP_TEXT.toLowerCase()}, le prénom, le nom, le numéro de téléphone et l&apos;opérateur afin de {LEGAL_PLACEHOLDERS.purpose}.
          Durée de conservation : {LEGAL_PLACEHOLDERS.retention}. Accès limité à l&apos;équipe habilitée. Pour exercer tes
          droits : {getDpoEmail()}.{" "}
          <Link href="/politique-de-confidentialite" className="text-accent underline-offset-2 hover:underline">
            Politique de confidentialité
          </Link>
          .
        </p>
      </form>
    </div>
  );
}
