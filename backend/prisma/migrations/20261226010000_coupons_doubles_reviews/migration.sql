-- CreateEnum
CREATE TYPE "DiscountType" AS ENUM ('FIXED', 'PERCENT');

-- CreateEnum
CREATE TYPE "DiscountKind" AS ENUM ('COUPON', 'FIRST_PURCHASE');

-- CreateEnum
CREATE TYPE "ReviewStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- AlterTable
ALTER TABLE "order_attempts" ADD COLUMN     "quantity" INTEGER NOT NULL DEFAULT 1;

-- AlterTable
ALTER TABLE "orders" ADD COLUMN     "accountHidden" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "accountKey" VARCHAR(254),
ADD COLUMN     "couponCode" VARCHAR(30),
ADD COLUMN     "couponId" TEXT,
ADD COLUMN     "deliverTimes" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN     "discountAmount" DECIMAL(14,2) NOT NULL DEFAULT 0,
ADD COLUMN     "discountKind" "DiscountKind";

-- AlterTable
ALTER TABLE "product_packages" ADD COLUMN     "deliverTimes" INTEGER NOT NULL DEFAULT 1;

-- AlterTable
ALTER TABLE "store_settings" ADD COLUMN     "firstPurchaseEnabled" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "firstPurchaseMaxDiscount" DECIMAL(14,2),
ADD COLUMN     "firstPurchaseMinOrder" DECIMAL(14,2) NOT NULL DEFAULT 250,
ADD COLUMN     "firstPurchaseTopupsOnly" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "firstPurchaseType" "DiscountType" NOT NULL DEFAULT 'FIXED',
ADD COLUMN     "firstPurchaseValue" DECIMAL(14,2) NOT NULL DEFAULT 15;

-- CreateTable
CREATE TABLE "coupons" (
    "id" TEXT NOT NULL,
    "code" VARCHAR(30) NOT NULL,
    "type" "DiscountType" NOT NULL,
    "value" DECIMAL(14,2) NOT NULL,
    "maxDiscount" DECIMAL(14,2),
    "minOrder" DECIMAL(14,2),
    "startsAt" TIMESTAMP(3),
    "endsAt" TIMESTAMP(3),
    "maxUses" INTEGER,
    "maxUsesPerUser" INTEGER,
    "categoryIds" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "productIds" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "packageIds" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "coupons_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reviews" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "productId" TEXT,
    "isTest" BOOLEAN NOT NULL DEFAULT false,
    "rating" INTEGER NOT NULL,
    "comment" VARCHAR(500),
    "authorName" VARCHAR(40),
    "status" "ReviewStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "reviews_pkey" PRIMARY KEY ("id")
);

-- Earlier orders get their game account too, so a returning player is known as one
UPDATE "orders" SET "accountKey" = lower(left(btrim(coalesce(
    "checkoutData"->>'PLAYER_ID', "checkoutData"->>'USERNAME', "checkoutData"->>'EMAIL', "checkoutData"->>'PHONE')), 254))
WHERE coalesce("checkoutData"->>'PLAYER_ID', "checkoutData"->>'USERNAME', "checkoutData"->>'EMAIL', "checkoutData"->>'PHONE') IS NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "coupons_code_key" ON "coupons"("code");

-- CreateIndex
CREATE INDEX "coupons_createdAt_idx" ON "coupons"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "reviews_orderId_key" ON "reviews"("orderId");

-- CreateIndex
CREATE INDEX "reviews_productId_status_createdAt_idx" ON "reviews"("productId", "status", "createdAt");

-- CreateIndex
CREATE INDEX "reviews_createdAt_idx" ON "reviews"("createdAt");

-- CreateIndex
CREATE INDEX "reviews_status_createdAt_idx" ON "reviews"("status", "createdAt");

-- CreateIndex
CREATE INDEX "orders_couponId_status_idx" ON "orders"("couponId", "status");

-- CreateIndex
CREATE INDEX "orders_productId_accountKey_idx" ON "orders"("productId", "accountKey");

-- AddForeignKey
ALTER TABLE "orders" ADD CONSTRAINT "orders_couponId_fkey" FOREIGN KEY ("couponId") REFERENCES "coupons"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE SET NULL ON UPDATE CASCADE;
