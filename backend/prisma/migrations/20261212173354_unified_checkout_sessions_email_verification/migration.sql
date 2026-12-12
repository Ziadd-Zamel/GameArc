-- CreateEnum
CREATE TYPE "EmailChallengePurpose" AS ENUM ('VERIFY_EMAIL', 'RECOVER_ACCOUNT');

-- AlterTable
ALTER TABLE "checkout_sessions" ADD COLUMN     "paymentCurrency" VARCHAR(3);

-- AlterTable
ALTER TABLE "orders" ADD COLUMN     "paymentCurrency" VARCHAR(3),
ADD COLUMN     "paymentIssue" VARCHAR(255);

-- AlterTable
ALTER TABLE "refresh_tokens" ADD COLUMN     "sessionId" TEXT;

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "emailVerifiedAt" TIMESTAMP(3),
ADD COLUMN     "ordersVisibleFrom" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "user_sessions" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "revokedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "user_sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "email_challenges" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "purpose" "EmailChallengePurpose" NOT NULL,
    "email" VARCHAR(254) NOT NULL,
    "sessionId" TEXT,
    "codeHash" VARCHAR(64) NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "sends" INTEGER NOT NULL DEFAULT 1,
    "windowStart" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastSentAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "email_challenges_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "user_sessions_userId_idx" ON "user_sessions"("userId");

-- CreateIndex
CREATE INDEX "email_challenges_sessionId_idx" ON "email_challenges"("sessionId");

-- CreateIndex
CREATE INDEX "email_challenges_expiresAt_idx" ON "email_challenges"("expiresAt");

-- CreateIndex
CREATE UNIQUE INDEX "email_challenges_userId_purpose_key" ON "email_challenges"("userId", "purpose");

-- CreateIndex
CREATE INDEX "refresh_tokens_sessionId_idx" ON "refresh_tokens"("sessionId");

-- AddForeignKey
ALTER TABLE "user_sessions" ADD CONSTRAINT "user_sessions_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "refresh_tokens" ADD CONSTRAINT "refresh_tokens_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "user_sessions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "email_challenges" ADD CONSTRAINT "email_challenges_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "email_challenges" ADD CONSTRAINT "email_challenges_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "user_sessions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Backfill: every existing Cashly invoice was created with currency "EGP" (cashly.ts always sent it, and Cashly
-- refuses any other currency), so an existing invoice is an EGP invoice. Rows without an invoice stay null.
UPDATE "orders" SET "paymentCurrency" = 'EGP' WHERE "paymentInvoiceId" IS NOT NULL AND "paymentCurrency" IS NULL;
UPDATE "checkout_sessions" SET "paymentCurrency" = 'EGP' WHERE "paymentInvoiceId" IS NOT NULL AND "paymentCurrency" IS NULL;
