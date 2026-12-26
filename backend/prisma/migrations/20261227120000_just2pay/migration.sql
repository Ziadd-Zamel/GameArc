-- CreateEnum
CREATE TYPE "PaymentProvider" AS ENUM ('CASHLY', 'JUST2PAY');

-- CreateEnum
CREATE TYPE "PaymentAttemptStatus" AS ENUM ('CREATING', 'OPEN', 'PROCESSING', 'PAID', 'FAILED', 'EXPIRED');

-- AlterTable
ALTER TABLE "orders" ADD COLUMN     "paymentProvider" "PaymentProvider";

-- AlterTable
ALTER TABLE "store_settings" ADD COLUMN     "just2payEnabled" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "payment_attempts" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "provider" "PaymentProvider" NOT NULL,
    "status" "PaymentAttemptStatus" NOT NULL DEFAULT 'CREATING',
    "merchantReference" VARCHAR(64) NOT NULL,
    "idempotencyKey" VARCHAR(100) NOT NULL,
    "requestBody" VARCHAR(2000) NOT NULL,
    "amountPiasters" INTEGER NOT NULL,
    "currency" VARCHAR(3) NOT NULL,
    "sessionId" VARCHAR(100),
    "checkoutUrl" VARCHAR(1000),
    "paymentId" VARCHAR(100),
    "reason" VARCHAR(100),
    "issue" VARCHAR(255),
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "checkedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "payment_attempts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payment_events" (
    "id" TEXT NOT NULL,
    "provider" "PaymentProvider" NOT NULL,
    "eventId" VARCHAR(100) NOT NULL,
    "type" VARCHAR(60) NOT NULL,
    "sessionId" VARCHAR(100),
    "merchantReference" VARCHAR(64),
    "note" VARCHAR(255),
    "processedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "payment_events_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "payment_attempts_merchantReference_key" ON "payment_attempts"("merchantReference");

-- CreateIndex
CREATE UNIQUE INDEX "payment_attempts_idempotencyKey_key" ON "payment_attempts"("idempotencyKey");

-- CreateIndex
CREATE UNIQUE INDEX "payment_attempts_sessionId_key" ON "payment_attempts"("sessionId");

-- CreateIndex
CREATE INDEX "payment_attempts_orderId_createdAt_idx" ON "payment_attempts"("orderId", "createdAt");

-- CreateIndex
CREATE INDEX "payment_attempts_status_checkedAt_idx" ON "payment_attempts"("status", "checkedAt");

-- CreateIndex
CREATE INDEX "payment_attempts_createdAt_idx" ON "payment_attempts"("createdAt");

-- CreateIndex
CREATE INDEX "payment_events_processedAt_createdAt_idx" ON "payment_events"("processedAt", "createdAt");

-- CreateIndex
CREATE INDEX "payment_events_provider_type_createdAt_idx" ON "payment_events"("provider", "type", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "payment_events_provider_eventId_key" ON "payment_events"("provider", "eventId");

-- AddForeignKey
ALTER TABLE "payment_attempts" ADD CONSTRAINT "payment_attempts_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;

