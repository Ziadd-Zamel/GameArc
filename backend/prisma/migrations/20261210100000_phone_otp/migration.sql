-- SMS codes for sign-up (no account data is stored until the code is confirmed)
CREATE TYPE "OtpPurpose" AS ENUM ('REGISTER');

CREATE TABLE "phone_otps" (
    "id" TEXT NOT NULL,
    "phone" VARCHAR(16) NOT NULL,
    "purpose" "OtpPurpose" NOT NULL,
    "codeHash" VARCHAR(64) NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "sends" INTEGER NOT NULL DEFAULT 1,
    "windowStart" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastSentAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "phone_otps_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "phone_otps_phone_purpose_key" ON "phone_otps"("phone", "purpose");
CREATE INDEX "phone_otps_expiresAt_idx" ON "phone_otps"("expiresAt");

CREATE TABLE "sms_daily_counts" (
    "day" VARCHAR(10) NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "sms_daily_counts_pkey" PRIMARY KEY ("day")
);

-- checkout-register: a retried request returns the order it already placed
ALTER TABLE "orders" ADD COLUMN "idempotencyKey" VARCHAR(100);
CREATE UNIQUE INDEX "orders_idempotencyKey_key" ON "orders"("idempotencyKey");
