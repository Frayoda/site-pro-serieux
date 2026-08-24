import { Suspense } from "react";
import { Logo } from "@/components/Logo";
import { LoginForm } from "@/components/admin/LoginForm";

export default function AdminLoginPage() {
  return (
    <section className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-5 py-16">
      <div className="card-cartoon">
        <Logo />
        <h1 className="mt-6 text-3xl font-black text-white">Espace interne</h1>
        <p className="mt-2 text-sm font-semibold text-ink-muted">Accès réservé à l&apos;équipe.</p>
        <div className="mt-8">
          <Suspense>
            <LoginForm />
          </Suspense>
        </div>
      </div>
    </section>
  );
}
