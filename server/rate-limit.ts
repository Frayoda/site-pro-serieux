import { prisma } from "@/lib/prisma";
import { getAdminLoginLimit, getRateLimitPerHour } from "@/lib/site";

type LimitResult = {
  ok: boolean;
  retryAfterSeconds: number;
};

async function countHits(key: string, windowMs: number): Promise<number> {
  const since = new Date(Date.now() - windowMs);
  return prisma.rateLimitHit.count({
    where: {
      key,
      createdAt: { gte: since },
    },
  });
}

async function recordHit(key: string): Promise<void> {
  await prisma.rateLimitHit.create({ data: { key } });
}

export async function consumeRateLimit(
  key: string,
  limit: number,
  windowMs: number,
): Promise<LimitResult> {
  const count = await countHits(key, windowMs);
  if (count >= limit) {
    return { ok: false, retryAfterSeconds: Math.ceil(windowMs / 1000) };
  }
  await recordHit(key);
  return { ok: true, retryAfterSeconds: 0 };
}

export async function limitSubmissions(ipHash: string): Promise<LimitResult> {
  const windowMs = 60 * 60 * 1000;
  const limit = getRateLimitPerHour();
  const since = new Date(Date.now() - windowMs);

  const [hits, submissions] = await Promise.all([
    countHits(`submit:${ipHash}`, windowMs),
    prisma.submission.count({
      where: {
        ipHash,
        createdAt: { gte: since },
      },
    }),
  ]);

  if (hits >= limit || submissions >= limit) {
    return { ok: false, retryAfterSeconds: 3600 };
  }

  await recordHit(`submit:${ipHash}`);
  return { ok: true, retryAfterSeconds: 0 };
}

export async function limitAdminLogin(ipHash: string): Promise<LimitResult> {
  return consumeRateLimit(`admin-login:${ipHash}`, getAdminLoginLimit(), 15 * 60 * 1000);
}

export async function cleanupOldRateLimits(): Promise<void> {
  const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000);
  await prisma.rateLimitHit.deleteMany({
    where: { createdAt: { lt: cutoff } },
  });
}
