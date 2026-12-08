-- CreateEnum
CREATE TYPE "ProductKind" AS ENUM ('TOPUP', 'GIFT_CARD');

-- CreateTable
CREATE TABLE "products" (
    "id" TEXT NOT NULL,
    "kind" "ProductKind" NOT NULL,
    "categoryId" TEXT NOT NULL,
    "nameEn" VARCHAR(150) NOT NULL,
    "nameAr" VARCHAR(150) NOT NULL,
    "descriptionEn" TEXT NOT NULL,
    "descriptionAr" TEXT NOT NULL,
    "contentEn" TEXT,
    "contentAr" TEXT,
    "slug" VARCHAR(120) NOT NULL,
    "imagePath" VARCHAR(255) NOT NULL,
    "bannerPath" VARCHAR(255),
    "cardImagePath" VARCHAR(255),
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "showOnHome" BOOLEAN NOT NULL DEFAULT false,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "metaTitleEn" VARCHAR(255),
    "metaTitleAr" VARCHAR(255),
    "metaDescriptionEn" VARCHAR(500),
    "metaDescriptionAr" VARCHAR(500),
    "imageAltEn" VARCHAR(255),
    "imageAltAr" VARCHAR(255),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "products_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "product_slug_redirects" (
    "id" TEXT NOT NULL,
    "slug" VARCHAR(120) NOT NULL,
    "productId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "product_slug_redirects_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "products_slug_key" ON "products"("slug");

-- CreateIndex
CREATE INDEX "products_categoryId_idx" ON "products"("categoryId");

-- CreateIndex
CREATE INDEX "products_isActive_idx" ON "products"("isActive");

-- CreateIndex
CREATE INDEX "products_sortOrder_idx" ON "products"("sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "product_slug_redirects_slug_key" ON "product_slug_redirects"("slug");

-- CreateIndex
CREATE INDEX "product_slug_redirects_productId_idx" ON "product_slug_redirects"("productId");

-- AddForeignKey
ALTER TABLE "products" ADD CONSTRAINT "products_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_slug_redirects" ADD CONSTRAINT "product_slug_redirects_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;
