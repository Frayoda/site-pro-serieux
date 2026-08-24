-- CreateEnum
CREATE TYPE "Operator" AS ENUM ('orange', 'sfr', 'bouygues', 'free');

-- CreateEnum
CREATE TYPE "SubmissionStatus" AS ENUM ('received', 'processed', 'archived');

-- CreateEnum
CREATE TYPE "DiscordStatus" AS ENUM ('pending', 'sent', 'failed');

-- CreateTable
CREATE TABLE "Counter" (
    "id" TEXT NOT NULL,
    "value" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "Counter_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Submission" (
    "id" TEXT NOT NULL,
    "submissionNumber" INTEGER NOT NULL,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "phoneE164" TEXT NOT NULL,
    "operator" "Operator" NOT NULL,
    "status" "SubmissionStatus" NOT NULL DEFAULT 'received',
    "discordStatus" "DiscordStatus" NOT NULL DEFAULT 'pending',
    "discordAttempts" INTEGER NOT NULL DEFAULT 0,
    "discordLastError" TEXT,
    "discordSentAt" TIMESTAMP(3),
    "consentAt" TIMESTAMP(3) NOT NULL,
    "privacyPolicyVersion" TEXT NOT NULL,
    "ipHash" TEXT NOT NULL,
    "userAgentHash" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Submission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RateLimitHit" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RateLimitHit_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Submission_submissionNumber_key" ON "Submission"("submissionNumber");

-- CreateIndex
CREATE INDEX "Submission_createdAt_idx" ON "Submission"("createdAt");

-- CreateIndex
CREATE INDEX "Submission_operator_idx" ON "Submission"("operator");

-- CreateIndex
CREATE INDEX "Submission_status_idx" ON "Submission"("status");

-- CreateIndex
CREATE INDEX "Submission_discordStatus_idx" ON "Submission"("discordStatus");

-- CreateIndex
CREATE INDEX "Submission_ipHash_createdAt_idx" ON "Submission"("ipHash", "createdAt");

-- CreateIndex
CREATE INDEX "Submission_phoneE164_idx" ON "Submission"("phoneE164");

-- CreateIndex
CREATE INDEX "RateLimitHit_key_createdAt_idx" ON "RateLimitHit"("key", "createdAt");
