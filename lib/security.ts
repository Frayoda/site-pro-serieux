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
  const cfIp = request.headers.get("cf-connecting-ip")?.trim();
  if (cfIp) return cfIp;

  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }

  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  return "0.0.0.0";
}

export function isBlockedIp(ip: string): boolean {
  const raw = process.env.BLOCKED_IPS?.trim();
  if (!raw) return false;
  const blocked = new Set(
    raw
      .split(/[,\s]+/)
      .map((value) => value.trim())
      .filter(Boolean),
  );
  return blocked.has(ip);
}

export function isAutomatedClient(userAgent: string | null): boolean {
  if (!userAgent || userAgent.trim().length < 12) return true;
  return /(?:curl|wget|python-requests|python-urllib|go-http-client|libwww|scrapy|postman|insomnia|aiohttp|java\/|php\/|httpclient|okhttp)/i.test(
    userAgent,
  );
}

function addOrigin(origins: Set<string>, raw?: string | null) {
  if (!raw) return;
  const cleaned = raw.trim().replace(/\/$/, "");
  if (!cleaned) return;
  try {
    const url = new URL(cleaned.includes("://") ? cleaned : `https://${cleaned}`);
    origins.add(url.origin);
    const host = url.hostname;
    if (host.startsWith("www.")) {
      origins.add(`${url.protocol}//${host.slice(4)}`);
    } else if (host.includes(".")) {
      origins.add(`${url.protocol}//www.${host}`);
    }
  } catch {
    origins.add(cleaned);
  }
}

function allowedOrigins(): Set<string> {
  const origins = new Set<string>();
  addOrigin(origins, process.env.NEXT_PUBLIC_SITE_URL);
  addOrigin(origins, process.env.VERCEL_PROJECT_PRODUCTION_URL);
  addOrigin(origins, process.env.VERCEL_URL);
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
