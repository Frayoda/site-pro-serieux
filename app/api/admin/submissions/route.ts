import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isOperator } from "@/lib/operators";
import { isAdminAuthenticated } from "@/server/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json({ success: false, message: "Non authentifié." }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim() ?? "";
  const operator = searchParams.get("operator")?.trim() ?? "";
  const page = Math.max(1, Number(searchParams.get("page") ?? "1") || 1);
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

  const [total, items, pendingDiscord] = await Promise.all([
    prisma.submission.count({ where }),
    prisma.submission.findMany({
      where,
      orderBy: { submissionNumber: "desc" },
      skip,
      take,
      select: {
        id: true,
        submissionNumber: true,
        firstName: true,
        lastName: true,
        extraText: true,
        phone: true,
        operator: true,
        status: true,
        discordStatus: true,
        createdAt: true,
        privacyPolicyVersion: true,
      },
    }),
    prisma.submission.count({ where: { discordStatus: "pending" } }),
  ]);

  return NextResponse.json({
    success: true,
    total,
    pendingDiscord,
    page,
    pageSize: take,
    items,
  });
}
