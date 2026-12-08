-- CreateTable
CREATE TABLE "product_regions" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "regionId" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "product_regions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "product_packages" (
    "id" TEXT NOT NULL,
    "productRegionId" TEXT NOT NULL,
    "nameEn" VARCHAR(150) NOT NULL,
    "nameAr" VARCHAR(150) NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "product_packages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "package_prices" (
    "id" TEXT NOT NULL,
    "packageId" TEXT NOT NULL,
    "zoneId" TEXT NOT NULL,
    "price" DECIMAL(14,2) NOT NULL,
    "compareAtPrice" DECIMAL(14,2),

    CONSTRAINT "package_prices_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "package_offers" (
    "id" TEXT NOT NULL,
    "packageId" TEXT NOT NULL,
    "topupId" TEXT,
    "giftCardId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "package_offers_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "product_regions_regionId_idx" ON "product_regions"("regionId");

-- CreateIndex
CREATE UNIQUE INDEX "product_regions_productId_regionId_key" ON "product_regions"("productId", "regionId");

-- CreateIndex
CREATE INDEX "product_packages_productRegionId_sortOrder_idx" ON "product_packages"("productRegionId", "sortOrder");

-- CreateIndex
CREATE INDEX "package_prices_zoneId_idx" ON "package_prices"("zoneId");

-- CreateIndex
CREATE UNIQUE INDEX "package_prices_packageId_zoneId_key" ON "package_prices"("packageId", "zoneId");

-- CreateIndex
CREATE INDEX "package_offers_topupId_idx" ON "package_offers"("topupId");

-- CreateIndex
CREATE INDEX "package_offers_giftCardId_idx" ON "package_offers"("giftCardId");

-- CreateIndex
CREATE UNIQUE INDEX "package_offers_packageId_topupId_key" ON "package_offers"("packageId", "topupId");

-- CreateIndex
CREATE UNIQUE INDEX "package_offers_packageId_giftCardId_key" ON "package_offers"("packageId", "giftCardId");

-- AddForeignKey
ALTER TABLE "product_regions" ADD CONSTRAINT "product_regions_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_regions" ADD CONSTRAINT "product_regions_regionId_fkey" FOREIGN KEY ("regionId") REFERENCES "regions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_packages" ADD CONSTRAINT "product_packages_productRegionId_fkey" FOREIGN KEY ("productRegionId") REFERENCES "product_regions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "package_prices" ADD CONSTRAINT "package_prices_packageId_fkey" FOREIGN KEY ("packageId") REFERENCES "product_packages"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "package_prices" ADD CONSTRAINT "package_prices_zoneId_fkey" FOREIGN KEY ("zoneId") REFERENCES "zones"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "package_offers" ADD CONSTRAINT "package_offers_packageId_fkey" FOREIGN KEY ("packageId") REFERENCES "product_packages"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "package_offers" ADD CONSTRAINT "package_offers_topupId_fkey" FOREIGN KEY ("topupId") REFERENCES "topups"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "package_offers" ADD CONSTRAINT "package_offers_giftCardId_fkey" FOREIGN KEY ("giftCardId") REFERENCES "gift_cards"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- A link points at exactly one provider item: a top-up package or a gift card
ALTER TABLE "package_offers" ADD CONSTRAINT "package_offers_one_item_check" CHECK (("topupId" IS NULL) <> ("giftCardId" IS NULL));

-- A price can't be negative
ALTER TABLE "package_prices" ADD CONSTRAINT "package_prices_price_check" CHECK ("price" >= 0 AND ("compareAtPrice" IS NULL OR "compareAtPrice" >= 0));
