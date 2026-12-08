-- CreateEnum
CREATE TYPE "PackageBadge" AS ENUM ('HOT', 'POPULAR', 'NEW', 'LIMITED');

-- AlterTable
ALTER TABLE "product_packages" ADD COLUMN     "badge" "PackageBadge",
ADD COLUMN     "bonusAr" VARCHAR(40),
ADD COLUMN     "bonusEn" VARCHAR(40),
ADD COLUMN     "groupId" TEXT,
ADD COLUMN     "imagePath" VARCHAR(255),
ADD COLUMN     "units" DECIMAL(14,2);

-- CreateTable
CREATE TABLE "product_package_groups" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "nameEn" VARCHAR(60) NOT NULL,
    "nameAr" VARCHAR(60) NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "product_package_groups_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "product_package_groups_productId_sortOrder_idx" ON "product_package_groups"("productId", "sortOrder");

-- CreateIndex
CREATE INDEX "product_packages_groupId_idx" ON "product_packages"("groupId");

-- AddForeignKey
ALTER TABLE "product_packages" ADD CONSTRAINT "product_packages_groupId_fkey" FOREIGN KEY ("groupId") REFERENCES "product_package_groups"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_package_groups" ADD CONSTRAINT "product_package_groups_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- A package gives at least something
ALTER TABLE "product_packages" ADD CONSTRAINT "product_packages_units_check" CHECK ("units" IS NULL OR "units" > 0);
