import type { Operator } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { normalizePhone } from "@/lib/phone";
import { getPrivacyPolicyVersion } from "@/lib/site";
import type { OperatorValue } from "@/lib/operators";
import type { SubmissionInput } from "@/lib/validation";
import { notifySubmissionAndUpdate, retryPendingDiscordNotifications } from "@/server/discord";

type CreateSubmissionParams = {
  input: SubmissionInput;
  ipHash: string;
  userAgentHash: string | null;
};

export type CreatedSubmission = {
  id: string;
  submissionNumber: number;
};

export async function createSubmission(
  params: CreateSubmissionParams,
): Promise<CreatedSubmission> {
  const phone = normalizePhone(params.input.phone);
  if (!phone) {
    throw new Error("invalid_phone");
  }

  const operator = params.input.operator as OperatorValue;

  const submission = await prisma.$transaction(async (tx) => {
    const numberRows = await tx.$queryRaw<{ value: number }[]>`
      INSERT INTO "Counter" ("id", "value")
      VALUES ('submissions', 1)
      ON CONFLICT ("id")
      DO UPDATE SET "value" = "Counter"."value" + 1
      RETURNING "value"
    `;
    const submissionNumber = numberRows[0]?.value;
    if (!submissionNumber) {
      throw new Error("counter_failed");
    }

    return tx.submission.create({
      data: {
        submissionNumber,
        extraText: params.input.extraText,
        firstName: params.input.firstName,
        lastName: params.input.lastName,
        phone: phone.international,
        phoneE164: phone.e164,
        operator: operator as Operator,
        status: "received",
        discordStatus: "pending",
        consentAt: new Date(),
        privacyPolicyVersion: getPrivacyPolicyVersion(),
        ipHash: params.ipHash,
        userAgentHash: params.userAgentHash,
      },
    });
  });

  try {
    await notifySubmissionAndUpdate({
      id: submission.id,
      submissionNumber: submission.submissionNumber,
      extraText: submission.extraText,
      firstName: submission.firstName,
      lastName: submission.lastName,
      phoneInternational: submission.phone,
      operator,
      createdAt: submission.createdAt,
    });
  } catch (error) {
    console.error("discord_notify_failed", { id: submission.id, reason: error instanceof Error ? error.name : "unknown" });
  }

  retryPendingDiscordNotifications(5).catch((error) => {
    console.error("discord_retry_failed", { reason: error instanceof Error ? error.name : "unknown" });
  });

  return {
    id: submission.id,
    submissionNumber: submission.submissionNumber,
  };
}
