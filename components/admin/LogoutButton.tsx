"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function LogoutButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function logout() {
    if (loading) return;
    setLoading(true);
    await fetch("/api/admin/logout", { method: "POST" });
    router.replace("/admin/login");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={logout}
      className="rounded-full border-2 border-night-line bg-night-raised px-4 py-2 text-sm font-extrabold text-ink-muted transition hover:border-accent hover:text-accent"
    >
      {loading ? "Déconnexion..." : "Se déconnecter"}
    </button>
  );
}
