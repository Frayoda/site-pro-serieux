"use client";

import { FormEvent, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = (await response.json().catch(() => null)) as { success?: boolean; message?: string } | null;
      if (!response.ok || !data?.success) {
        setError(data?.message ?? "Identifiants invalides.");
        setSubmitting(false);
        return;
      }
      const from = searchParams.get("from") || "/admin";
      router.replace(from.startsWith("/admin") ? from : "/admin");
      router.refresh();
    } catch {
      setError("Une erreur est survenue.");
      setSubmitting(false);
    }
  }

  return (
    <form className="space-y-5" onSubmit={onSubmit}>
      <div>
        <label htmlFor="username" className="mb-2 block text-sm font-extrabold text-white">
          Identifiant
        </label>
        <input
          id="username"
          name="username"
          className="input-field"
          autoComplete="username"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          required
        />
      </div>
      <div>
        <label htmlFor="password" className="mb-2 block text-sm font-extrabold text-white">
          Mot de passe
        </label>
        <input
          id="password"
          name="password"
          type="password"
          className="input-field"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />
      </div>
      {error ? (
        <p className="rounded-[18px] bg-danger-soft px-4 py-3 text-sm font-bold text-danger" role="alert">
          {error}
        </p>
      ) : null}
      <button type="submit" disabled={submitting} className="btn-neon">
        {submitting ? "Connexion..." : "Se connecter"}
      </button>
    </form>
  );
}
