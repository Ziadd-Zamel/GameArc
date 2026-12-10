-- Guest checkouts wait here for their payment; the account and order are made only once it's paid
CREATE TABLE "checkout_sessions" (
    "id" TEXT NOT NULL,
    "idempotencyKey" VARCHAR(100) NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "phone" VARCHAR(16) NOT NULL,
    "passwordHash" VARCHAR(255) NOT NULL,
    "isPhoneVerified" BOOLEAN NOT NULL DEFAULT false,
    "orderDraft" JSONB NOT NULL,
    "totalPrice" DECIMAL(14,2) NOT NULL,
    "currency" VARCHAR(3) NOT NULL,
    "paymentInvoiceId" VARCHAR(100),
    "paymentUrl" VARCHAR(500),
    "paymentAmount" DECIMAL(14,2),
    "paymentCheckedAt" TIMESTAMP(3),
    "paidAt" TIMESTAMP(3),
    "orderId" TEXT,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "checkout_sessions_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "checkout_sessions_idempotencyKey_key" ON "checkout_sessions"("idempotencyKey");
CREATE UNIQUE INDEX "checkout_sessions_paymentInvoiceId_key" ON "checkout_sessions"("paymentInvoiceId");
CREATE UNIQUE INDEX "checkout_sessions_orderId_key" ON "checkout_sessions"("orderId");
CREATE INDEX "checkout_sessions_email_idx" ON "checkout_sessions"("email");
CREATE INDEX "checkout_sessions_phone_idx" ON "checkout_sessions"("phone");
CREATE INDEX "checkout_sessions_expiresAt_idx" ON "checkout_sessions"("expiresAt");
