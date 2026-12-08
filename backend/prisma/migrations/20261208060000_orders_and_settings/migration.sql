-- CreateEnum
CREATE TYPE "OrderStatus" AS ENUM ('PENDING_PAYMENT', 'PAID', 'PROCESSING', 'COMPLETED', 'FAILED', 'REFUNDED', 'CANCELED');

-- CreateEnum
CREATE TYPE "OrderAttemptStatus" AS ENUM ('PROCESSING', 'COMPLETED', 'FAILED', 'REJECTED', 'UNKNOWN');

-- CreateTable
CREATE TABLE "orders" (
    "id" TEXT NOT NULL,
    "number" SERIAL NOT NULL,
    "userId" TEXT NOT NULL,
    "productId" TEXT,
    "packageId" TEXT,
    "zoneId" TEXT NOT NULL,
    "kind" "ProductKind" NOT NULL,
    "productNameEn" VARCHAR(150) NOT NULL,
    "productNameAr" VARCHAR(150) NOT NULL,
    "packageNameEn" VARCHAR(150) NOT NULL,
    "packageNameAr" VARCHAR(150) NOT NULL,
    "regionCode" VARCHAR(30) NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "unitPrice" DECIMAL(14,2) NOT NULL,
    "totalPrice" DECIMAL(14,2) NOT NULL,
    "currency" VARCHAR(3) NOT NULL,
    "checkoutData" JSONB NOT NULL DEFAULT '{}',
    "playerName" VARCHAR(100),
    "status" "OrderStatus" NOT NULL DEFAULT 'PENDING_PAYMENT',
    "paymentMethod" VARCHAR(50),
    "paymentRef" VARCHAR(255),
    "paidAt" TIMESTAMP(3),
    "deliveredCodes" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "costUsd" DECIMAL(14,4),
    "failureReason" VARCHAR(500),
    "adminNote" VARCHAR(1000),
    "isTest" BOOLEAN NOT NULL DEFAULT false,
    "completedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "orders_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "order_attempts" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "providerId" TEXT NOT NULL,
    "topupId" TEXT,
    "giftCardId" TEXT,
    "providerSku" VARCHAR(120) NOT NULL,
    "itemName" VARCHAR(255) NOT NULL,
    "transactionId" VARCHAR(36) NOT NULL,
    "providerOrderId" VARCHAR(100),
    "status" "OrderAttemptStatus" NOT NULL,
    "price" DECIMAL(14,4),
    "currency" VARCHAR(10),
    "error" VARCHAR(500),
    "checkedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "order_attempts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "store_settings" (
    "id" TEXT NOT NULL DEFAULT 'store',
    "storeNameEn" VARCHAR(100) NOT NULL DEFAULT 'GameArc',
    "storeNameAr" VARCHAR(100) NOT NULL DEFAULT 'جيم آرك',
    "supportEmail" VARCHAR(254),
    "supportPhone" VARCHAR(20),
    "whatsapp" VARCHAR(20),
    "facebookUrl" VARCHAR(255),
    "instagramUrl" VARCHAR(255),
    "tiktokUrl" VARCHAR(255),
    "xUrl" VARCHAR(255),
    "youtubeUrl" VARCHAR(255),
    "telegramUrl" VARCHAR(255),
    "discordUrl" VARCHAR(255),
    "ordersEnabled" BOOLEAN NOT NULL DEFAULT true,
    "autoFulfill" BOOLEAN NOT NULL DEFAULT true,
    "tryNextProvider" BOOLEAN NOT NULL DEFAULT true,
    "maxCostIncreasePct" DECIMAL(5,2) NOT NULL DEFAULT 5,
    "maxOrderQuantity" INTEGER NOT NULL DEFAULT 10,
    "defaultMarginPct" DECIMAL(5,2) NOT NULL DEFAULT 15,
    "testMode" BOOLEAN NOT NULL DEFAULT false,
    "maintenanceMode" BOOLEAN NOT NULL DEFAULT false,
    "maintenanceMessageEn" VARCHAR(500),
    "maintenanceMessageAr" VARCHAR(500),
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "store_settings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "orders_number_key" ON "orders"("number");

-- CreateIndex
CREATE INDEX "orders_userId_createdAt_idx" ON "orders"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "orders_status_createdAt_idx" ON "orders"("status", "createdAt");

-- CreateIndex
CREATE INDEX "orders_createdAt_idx" ON "orders"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "order_attempts_transactionId_key" ON "order_attempts"("transactionId");

-- CreateIndex
CREATE INDEX "order_attempts_orderId_idx" ON "order_attempts"("orderId");

-- CreateIndex
CREATE INDEX "order_attempts_status_checkedAt_idx" ON "order_attempts"("status", "checkedAt");

-- AddForeignKey
ALTER TABLE "orders" ADD CONSTRAINT "orders_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "orders" ADD CONSTRAINT "orders_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "orders" ADD CONSTRAINT "orders_packageId_fkey" FOREIGN KEY ("packageId") REFERENCES "product_packages"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "orders" ADD CONSTRAINT "orders_zoneId_fkey" FOREIGN KEY ("zoneId") REFERENCES "zones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "order_attempts" ADD CONSTRAINT "order_attempts_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "order_attempts" ADD CONSTRAINT "order_attempts_providerId_fkey" FOREIGN KEY ("providerId") REFERENCES "providers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "order_attempts" ADD CONSTRAINT "order_attempts_topupId_fkey" FOREIGN KEY ("topupId") REFERENCES "topups"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "order_attempts" ADD CONSTRAINT "order_attempts_giftCardId_fkey" FOREIGN KEY ("giftCardId") REFERENCES "gift_cards"("id") ON DELETE SET NULL ON UPDATE CASCADE;

