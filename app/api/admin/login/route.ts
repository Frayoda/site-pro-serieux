import { NextResponse } from "next/server";
import { z } from "zod";
import { getClientIp, hashWithSecret, isAllowedOrigin } from "@/lib/security";
import { createAdminToken, setAdminCookie, verifyAdminCredentials } from "@/server/auth";
import { limitAdminLogin } from "@/server/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const loginSchema = z.object({
  username: z.string().trim().min(1).max(80),
  password: z.string().min(1).max(200),
});

export async function POST(request: Request) {
  try {
    if (!isAllowedOrigin(request)) {
      return NextResponse.json({ success: false, message: "Requête refusée." }, { status: 403 });
    }

    const ipHash = hashWithSecret(getClientIp(request), "ip");
    const limit = await limitAdminLogin(ipHash);
    if (!limit.ok) {
      return NextResponse.json(
        { success: false, message: "Trop de tentatives. Réessayez plus tard." },
        { status: 429 },
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ success: false, message: "Identifiants invalides." }, { status: 400 });
    }

    if (!verifyAdminCredentials(parsed.data.username, parsed.data.password)) {
      return NextResponse.json({ success: false, message: "Identifiants invalides." }, { status: 401 });
    }

    const token = await createAdminToken();
    await setAdminCookie(token);

    return NextResponse.json({ success: true });
  } catch {
    console.error("admin_login_failed", { reason: "internal" });
    return NextResponse.json({ success: false, message: "Une erreur est survenue." }, { status: 500 });
  }
}
