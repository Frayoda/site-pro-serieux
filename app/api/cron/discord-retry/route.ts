import { NextResponse } from "next/server";
import { retryPendingDiscordNotifications } from "@/server/discord";
import { cleanupOldRateLimits } from "@/server/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function isAuthorized(request: Request): boolean {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) return false;
  const header = request.headers.get("authorization") ?? "";
  return header === `Bearer ${secret}`;
}

export async function GET(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ success: false, message: "Non autorisé." }, { status: 401 });
  }

  try {
    const sent = await retryPendingDiscordNotifications(15);
    await cleanupOldRateLimits();
    return NextResponse.json({ success: true, sent });
  } catch {
    console.error("cron_discord_retry_failed", { reason: "internal" });
    return NextResponse.json({ success: false, message: "Une erreur est survenue." }, { status: 500 });
  }
}
