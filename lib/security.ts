import { createHash, createHmac, timingSafeEqual } from "crypto";
import { requireAuthSecret } from "@/lib/site";

export function hashWithSecret(value: string, context: string): string {
  return createHmac("sha256", requireAuthSecret()).update(`${context}:${value}`).digest("hex");
}

export function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

export function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length) {
    timingSafeEqual(left, left);
    return false;
  }
  return timingSafeEqual(left, right);
}

export function sanitizePlainText(value: string, max = 200): string {
  return value
    .replace(/[\u0000-\u001F\u007F]/g, "")
    .replace(/@everyone/gi, "@\u200beveryone")
    .replace(/@here/gi, "@\u200bhere")
    .replace(/<@&?\d+>/g, "[mention bloquée]")
    .slice(0, max);
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }

  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  return "0.0.0.0";
}

function allowedOrigins(): Set<string> {
  const origins = new Set<string>();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
  if (siteUrl) origins.add(siteUrl);
  if (process.env.NODE_ENV !== "production") {
    origins.add("http://localhost:3000");
    origins.add("http://127.0.0.1:3000");
  }
  return origins;
}

export function isAllowedOrigin(request: Request): boolean {
  const allowed = allowedOrigins();
  if (allowed.size === 0) return false;

  const origin = request.headers.get("origin");
  if (origin) {
    return allowed.has(origin.replace(/\/$/, ""));
  }

  const referer = request.headers.get("referer");
  if (referer) {
    try {
      return allowed.has(new URL(referer).origin);
    } catch {
      return false;
    }
  }

  return false;
}
