-- CreateEnum
CREATE TYPE "StorePageKey" AS ENUM ('ABOUT', 'TERMS', 'PRIVACY', 'REFUND', 'DELIVERY', 'CONTACT');

-- CreateTable
CREATE TABLE "store_pages" (
    "id" TEXT NOT NULL,
    "key" "StorePageKey" NOT NULL,
    "contentEn" TEXT,
    "contentAr" TEXT,
    "metaTitleEn" VARCHAR(255),
    "metaTitleAr" VARCHAR(255),
    "metaDescriptionEn" VARCHAR(500),
    "metaDescriptionAr" VARCHAR(500),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "store_pages_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "store_pages_key_key" ON "store_pages"("key");
