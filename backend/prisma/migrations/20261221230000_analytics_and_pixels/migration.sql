-- CreateEnum
CREATE TYPE "PixelPlatform" AS ENUM ('GTM', 'GA4', 'META', 'TIKTOK', 'GOOGLE_ADS', 'SNAP');

-- CreateEnum
CREATE TYPE "PixelScope" AS ENUM ('ALL', 'PAGES');

-- CreateEnum
CREATE TYPE "VisitorEventType" AS ENUM ('PAGE_VIEW', 'VIEW_ITEM', 'SELECT_PACKAGE', 'BEGIN_CHECKOUT', 'PURCHASE');

-- AlterTable
ALTER TABLE "checkout_sessions" ADD COLUMN     "tracking" JSONB;

-- AlterTable
ALTER TABLE "orders" ADD COLUMN     "trackedAt" TIMESTAMP(3),
ADD COLUMN     "tracking" JSONB;

-- CreateTable
CREATE TABLE "tracking_pixels" (
    "id" TEXT NOT NULL,
    "platform" "PixelPlatform" NOT NULL,
    "name" VARCHAR(80) NOT NULL,
    "pixelId" VARCHAR(120) NOT NULL,
    "conversionLabel" VARCHAR(120),
    "serverToken" TEXT,
    "testEventCode" VARCHAR(60),
    "scope" "PixelScope" NOT NULL DEFAULT 'ALL',
    "paths" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tracking_pixels_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "visitor_events" (
    "id" BIGSERIAL NOT NULL,
    "type" "VisitorEventType" NOT NULL,
    "visitorId" VARCHAR(40) NOT NULL,
    "sessionId" VARCHAR(40) NOT NULL,
    "path" VARCHAR(255) NOT NULL,
    "locale" VARCHAR(5),
    "productId" TEXT,
    "packageId" TEXT,
    "orderId" TEXT,
    "value" DECIMAL(14,2),
    "referrer" VARCHAR(255),
    "source" VARCHAR(100),
    "medium" VARCHAR(100),
    "campaign" VARCHAR(100),
    "device" VARCHAR(10),
    "userId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "visitor_events_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "visitor_events_createdAt_idx" ON "visitor_events"("createdAt");

-- CreateIndex
CREATE INDEX "visitor_events_type_createdAt_idx" ON "visitor_events"("type", "createdAt");

-- CreateIndex
CREATE INDEX "visitor_events_productId_createdAt_idx" ON "visitor_events"("productId", "createdAt");

-- CreateIndex
CREATE INDEX "visitor_events_sessionId_createdAt_idx" ON "visitor_events"("sessionId", "createdAt");

-- CreateIndex
CREATE INDEX "visitor_events_visitorId_createdAt_idx" ON "visitor_events"("visitorId", "createdAt");

-- AddForeignKey
ALTER TABLE "visitor_events" ADD CONSTRAINT "visitor_events_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "visitor_events" ADD CONSTRAINT "visitor_events_packageId_fkey" FOREIGN KEY ("packageId") REFERENCES "product_packages"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "visitor_events" ADD CONSTRAINT "visitor_events_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "orders"("id") ON DELETE SET NULL ON UPDATE CASCADE;

