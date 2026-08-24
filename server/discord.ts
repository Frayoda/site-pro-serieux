import { FIRST_STEP_TEXT } from "@/lib/form-copy";
import { operatorLabel, type OperatorValue } from "@/lib/operators";
import { sanitizePlainText } from "@/lib/security";
import { getCompanyName } from "@/lib/site";
import { formatDateFr } from "@/lib/utils";
import { prisma } from "@/lib/prisma";

type DiscordPayload = {
  id: string;
  submissionNumber: number;
  extraText: string;
  firstName: string;
  lastName: string;
  phoneInternational: string;
  operator: OperatorValue;
  createdAt: Date;
};

const WEBHOOK_PREFIXES = [
  "https://discord.com/api/webhooks/",
  "https://discordapp.com/api/webhooks/",
];

function getWebhookUrl(): string | null {
  const url = process.env.DISCORD_WEBHOOK_URL?.trim();
  if (!url) return null;
  if (!WEBHOOK_PREFIXES.some((prefix) => url.startsWith(prefix))) return null;
  return url;
}

function buildEmbed(payload: DiscordPayload) {
  const extraText = sanitizePlainText(payload.extraText, 80);
  const firstName = sanitizePlainText(payload.firstName, 80);
  const lastName = sanitizePlainText(payload.lastName, 80);
  const phone = sanitizePlainText(payload.phoneInternational, 40);
  const operator = operatorLabel(payload.operator);
  const date = formatDateFr(payload.createdAt);

  return {
    title: "Nouvelle soumission",
    description: "Une nouvelle demande a été enregistrée depuis le formulaire du site.",
    color: 0xffff00,
    fields: [
      { name: "N° de soumission", value: `#${payload.submissionNumber}`, inline: true },
      { name: "Opérateur", value: operator, inline: true },
      { name: "Date", value: date, inline: true },
      { name: FIRST_STEP_TEXT, value: extraText, inline: false },
      { name: "Prénom", value: firstName, inline: true },
      { name: "Nom", value: lastName, inline: true },
      { name: "Téléphone", value: phone, inline: false },
    ],
    footer: { text: `Référence technique ${payload.id}` },
    timestamp: payload.createdAt.toISOString(),
  };
}

async function postWebhook(url: string, body: unknown): Promise<{ ok: boolean; error?: string; status?: number }> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    if (response.ok || response.status === 204) {
      return { ok: true, status: response.status };
    }

    return {
      ok: false,
      status: response.status,
      error: `discord_http_${response.status}`,
    };
  } catch (error) {
    const aborted = error instanceof Error && error.name === "AbortError";
    return {
      ok: false,
      error: aborted ? "discord_timeout" : "discord_network",
    };
  } finally {
    clearTimeout(timeout);
  }
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function sendDiscordNotification(
  payload: DiscordPayload,
): Promise<{ ok: boolean; error?: string }> {
  const url = getWebhookUrl();
  if (!url) {
    return { ok: false, error: "discord_not_configured" };
  }

  const body = {
    content: null,
    username: `${getCompanyName()} — Soumissions`.slice(0, 80),
    allowed_mentions: { parse: [] as string[] },
    embeds: [buildEmbed(payload)],
  };

  const delays = [0, 600, 1600];
  let lastError = "discord_unknown";

  for (const delay of delays) {
    if (delay) await sleep(delay);
    const result = await postWebhook(url, body);
    if (result.ok) return { ok: true };
    lastError = result.error ?? "discord_unknown";
    if (result.status && result.status >= 400 && result.status < 500 && result.status !== 429) {
      break;
    }
  }

  return { ok: false, error: lastError };
}

export async function notifySubmissionAndUpdate(payload: DiscordPayload): Promise<void> {
  const result = await sendDiscordNotification(payload);

  await prisma.submission.update({
    where: { id: payload.id },
    data: result.ok
      ? {
          discordStatus: "sent",
          discordSentAt: new Date(),
          discordLastError: null,
          discordAttempts: { increment: 1 },
        }
      : {
          discordStatus: "pending",
          discordLastError: result.error ?? "discord_unknown",
          discordAttempts: { increment: 1 },
        },
  });
}

export async function retryPendingDiscordNotifications(limit = 8): Promise<number> {
  const pending = await prisma.submission.findMany({
    where: {
      discordStatus: { in: ["pending", "failed"] },
      discordAttempts: { lt: 12 },
    },
    orderBy: { createdAt: "asc" },
    take: limit,
  });

  let sent = 0;
  for (const item of pending) {
    const result = await sendDiscordNotification({
      id: item.id,
      submissionNumber: item.submissionNumber,
      extraText: item.extraText,
      firstName: item.firstName,
      lastName: item.lastName,
      phoneInternational: item.phone,
      operator: item.operator,
      createdAt: item.createdAt,
    });

    await prisma.submission.update({
      where: { id: item.id },
      data: result.ok
        ? {
            discordStatus: "sent",
            discordSentAt: new Date(),
            discordLastError: null,
            discordAttempts: { increment: 1 },
          }
        : {
            discordStatus: item.discordAttempts + 1 >= 12 ? "failed" : "pending",
            discordLastError: result.error ?? "discord_unknown",
            discordAttempts: { increment: 1 },
          },
    });

    if (result.ok) sent += 1;
  }

  return sent;
}
