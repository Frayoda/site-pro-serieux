import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { fieldErrorsFromZod, submissionInputSchema } from "@/lib/validation";
import {
  getClientIp,
  hashWithSecret,
  isAllowedOrigin,
  isAutomatedClient,
  isBlockedIp,
  sha256,
} from "@/lib/security";
import { isFormEnabled } from "@/lib/site";
import { limitSubmissions, cleanupOldRateLimits } from "@/server/rate-limit";
import { createSubmission } from "@/server/submissions";
import { isSpamSubmission } from "@/lib/spam";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const GENERIC_ERROR = "Une erreur est survenue.";
const VALIDATION_ERROR = "Veuillez corriger les informations saisies.";
const RATE_LIMIT_ERROR = "Trop de tentatives. Réessayez plus tard.";
const UNAVAILABLE_ERROR = "Le formulaire est temporairement indisponible.";

function jsonError(message: string, status: number, fields?: Record<string, string>) {
  return NextResponse.json(
    {
      success: false,
      message,
      ...(fields ? { fields } : {}),
    },
    { status },
  );
}

export async function POST(request: Request) {
  try {
    if (!isFormEnabled()) {
      return jsonError(UNAVAILABLE_ERROR, 503);
    }

    if (!isAllowedOrigin(request)) {
      return jsonError(GENERIC_ERROR, 403);
    }

    const ip = getClientIp(request);
    if (isBlockedIp(ip) || isAutomatedClient(request.headers.get("user-agent"))) {
      return NextResponse.json({ success: true, submissionNumber: 0 }, { status: 200 });
    }

    const contentType = request.headers.get("content-type") ?? "";
    if (!contentType.includes("application/json")) {
      return jsonError(GENERIC_ERROR, 415);
    }

    let raw: unknown;
    try {
      raw = await request.json();
    } catch {
      return jsonError(GENERIC_ERROR, 400);
    }

    if (raw && typeof raw === "object" && "website" in raw) {
      const honeypot = (raw as { website?: unknown }).website;
      if (typeof honeypot === "string" && honeypot.trim().length > 0) {
        return NextResponse.json({ success: true, submissionNumber: 0 }, { status: 200 });
      }
    }

    const parsed = submissionInputSchema.safeParse(raw);
    if (!parsed.success) {
      return jsonError(VALIDATION_ERROR, 400, fieldErrorsFromZod(parsed.error));
    }

    if (isSpamSubmission(parsed.data)) {
      return NextResponse.json({ success: true, submissionNumber: 0 }, { status: 200 });
    }

    const ipHash = hashWithSecret(ip, "ip");
    const userAgent = request.headers.get("user-agent");
    const userAgentHash = userAgent ? sha256(userAgent).slice(0, 32) : null;

    const limit = await limitSubmissions(ipHash);
    if (!limit.ok) {
      return NextResponse.json(
        { success: false, message: RATE_LIMIT_ERROR },
        {
          status: 429,
          headers: { "Retry-After": String(limit.retryAfterSeconds) },
        },
      );
    }

    const created = await createSubmission({
      input: parsed.data,
      ipHash,
      userAgentHash,
    });

    cleanupOldRateLimits().catch(() => undefined);

    return NextResponse.json({
      success: true,
      submissionNumber: created.submissionNumber,
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return jsonError(VALIDATION_ERROR, 400, fieldErrorsFromZod(error));
    }

    const code = error instanceof Error ? error.message : "unknown";
    if (code === "invalid_phone") {
      return jsonError(VALIDATION_ERROR, 400, {
        phone: "Saisissez un numéro de téléphone valide.",
      });
    }

    console.error("submission_failed", { reason: code === "counter_failed" ? code : "internal" });
    return jsonError(GENERIC_ERROR, 500);
  }
}
