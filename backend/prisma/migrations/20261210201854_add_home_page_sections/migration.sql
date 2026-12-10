-- CreateEnum
CREATE TYPE "HomeSectionKey" AS ENUM ('CATEGORIES', 'TOPUPS', 'POPULAR', 'GIFT_CARDS');

-- AlterTable
ALTER TABLE "store_settings" ADD COLUMN     "homeMetaDescriptionAr" VARCHAR(500),
ADD COLUMN     "homeMetaDescriptionEn" VARCHAR(500),
ADD COLUMN     "homeMetaTitleAr" VARCHAR(255),
ADD COLUMN     "homeMetaTitleEn" VARCHAR(255);

-- CreateTable
CREATE TABLE "home_sections" (
    "id" TEXT NOT NULL,
    "key" "HomeSectionKey" NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "home_sections_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "home_section_items" (
    "id" TEXT NOT NULL,
    "sectionId" TEXT NOT NULL,
    "categoryId" TEXT,
    "productId" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "home_section_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "home_faqs" (
    "id" TEXT NOT NULL,
    "questionEn" VARCHAR(300) NOT NULL,
    "questionAr" VARCHAR(300) NOT NULL,
    "answerEn" VARCHAR(2000) NOT NULL,
    "answerAr" VARCHAR(2000) NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "home_faqs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "home_sections_key_key" ON "home_sections"("key");

-- CreateIndex
CREATE INDEX "home_section_items_sectionId_sortOrder_idx" ON "home_section_items"("sectionId", "sortOrder");

-- CreateIndex
CREATE INDEX "home_section_items_categoryId_idx" ON "home_section_items"("categoryId");

-- CreateIndex
CREATE INDEX "home_section_items_productId_idx" ON "home_section_items"("productId");

-- CreateIndex
CREATE UNIQUE INDEX "home_section_items_sectionId_categoryId_key" ON "home_section_items"("sectionId", "categoryId");

-- CreateIndex
CREATE UNIQUE INDEX "home_section_items_sectionId_productId_key" ON "home_section_items"("sectionId", "productId");

-- CreateIndex
CREATE INDEX "home_faqs_isActive_sortOrder_idx" ON "home_faqs"("isActive", "sortOrder");

-- AddForeignKey
ALTER TABLE "home_section_items" ADD CONSTRAINT "home_section_items_sectionId_fkey" FOREIGN KEY ("sectionId") REFERENCES "home_sections"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "home_section_items" ADD CONSTRAINT "home_section_items_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "categories"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "home_section_items" ADD CONSTRAINT "home_section_items_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;
