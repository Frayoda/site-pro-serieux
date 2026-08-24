import Link from "next/link";
import { Logo } from "@/components/Logo";
import { LogoutButton } from "@/components/admin/LogoutButton";
import { FIRST_STEP_TEXT } from "@/lib/form-copy";
import { prisma } from "@/lib/prisma";
import { OPERATORS, isOperator } from "@/lib/operators";
import { formatDateFr } from "@/lib/utils";

export const dynamic = "force-dynamic";

type Search = {
  q?: string;
  operator?: string;
  page?: string;
};

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<Search>;
}) {
  const params = await searchParams;
  const q = params.q?.trim() ?? "";
  const operator = params.operator?.trim() ?? "";
  const page = Math.max(1, Number(params.page ?? "1") || 1);
  const take = 20;
  const skip = (page - 1) * take;

  const where = {
    ...(isOperator(operator) ? { operator } : {}),
    ...(q
      ? {
          OR: [
            { firstName: { contains: q, mode: "insensitive" as const } },
            { lastName: { contains: q, mode: "insensitive" as const } },
            { extraText: { contains: q, mode: "insensitive" as const } },
            { phone: { contains: q, mode: "insensitive" as const } },
            { phoneE164: { contains: q } },
            ...(Number.isInteger(Number(q)) ? [{ submissionNumber: Number(q) }] : []),
          ],
        }
      : {}),
  };

  const [totalAll, total, pendingDiscord, items] = await Promise.all([
    prisma.submission.count(),
    prisma.submission.count({ where }),
    prisma.submission.count({ where: { discordStatus: "pending" } }),
    prisma.submission.findMany({
      where,
      orderBy: { submissionNumber: "desc" },
      skip,
      take,
    }),
  ]);

  const pages = Math.max(1, Math.ceil(total / take));

  return (
    <section className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Logo />
          <h1 className="mt-4 text-3xl font-black text-white">Soumissions</h1>
        </div>
        <LogoutButton />
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Stat label="Total" value={String(totalAll)} />
        <Stat label="Résultat filtré" value={String(total)} />
        <Stat label="Discord en attente" value={String(pendingDiscord)} />
      </div>

      <form className="mb-6 grid gap-3 rounded-cartoon bg-night-card p-4 sm:grid-cols-[1fr_180px_auto]" method="get">
        <label className="sr-only" htmlFor="q">
          Recherche
        </label>
        <input
          id="q"
          name="q"
          defaultValue={q}
          className="input-field"
          placeholder="Nom, téléphone ou n° de soumission"
        />
        <label className="sr-only" htmlFor="operator">
          Opérateur
        </label>
        <select id="operator" name="operator" defaultValue={operator} className="input-field">
          <option value="">Tous les opérateurs</option>
          {Object.entries(OPERATORS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <button type="submit" className="rounded-full bg-accent px-5 py-3 text-sm font-extrabold text-black hover:bg-accent-hover">
          Filtrer
        </button>
      </form>

      <div className="overflow-x-auto rounded-cartoon bg-night-card shadow-card">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-night-line text-xs font-black uppercase tracking-wider text-ink-faint">
            <tr>
              <th className="px-4 py-3">N°</th>
              <th className="px-4 py-3">{FIRST_STEP_TEXT}</th>
              <th className="px-4 py-3">Nom</th>
              <th className="px-4 py-3">Téléphone</th>
              <th className="px-4 py-3">Opérateur</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Statut</th>
              <th className="px-4 py-3">Discord</th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr>
                <td className="px-4 py-8 text-ink-muted" colSpan={8}>
                  Aucune soumission pour ces critères.
                </td>
              </tr>
            ) : (
              items.map((item) => (
                <tr key={item.id} className="border-b border-night-line last:border-0">
                  <td className="px-4 py-3 font-black text-accent">#{item.submissionNumber}</td>
                  <td className="px-4 py-3">{item.extraText}</td>
                  <td className="px-4 py-3">
                    {item.firstName} {item.lastName}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">{item.phone}</td>
                  <td className="px-4 py-3">{OPERATORS[item.operator]}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{formatDateFr(item.createdAt)}</td>
                  <td className="px-4 py-3">{item.status}</td>
                  <td className="px-4 py-3">{item.discordStatus}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-6 flex items-center justify-between text-sm text-ink-muted">
        <p>
          Page {page} / {pages}
        </p>
        <div className="flex gap-3">
          {page > 1 ? (
            <Link className="underline-offset-2 hover:underline" href={buildHref(q, operator, page - 1)}>
              Précédent
            </Link>
          ) : null}
          {page < pages ? (
            <Link className="underline-offset-2 hover:underline" href={buildHref(q, operator, page + 1)}>
              Suivant
            </Link>
          ) : null}
        </div>
      </div>
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-cartoon bg-night-card px-5 py-4 shadow-card">
      <p className="text-xs font-black uppercase tracking-[0.16em] text-ink-faint">{label}</p>
      <p className="mt-2 text-3xl font-black text-accent">{value}</p>
    </div>
  );
}

function buildHref(q: string, operator: string, page: number) {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (operator) params.set("operator", operator);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `/admin?${query}` : "/admin";
}
