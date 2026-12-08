-- CreateEnum
CREATE TYPE "CheckoutFieldKind" AS ENUM ('PLAYER_ID', 'SERVER_ID', 'USERNAME', 'EMAIL', 'PHONE');

-- AlterTable
ALTER TABLE "products" ADD COLUMN     "idHelpAr" VARCHAR(2000),
ADD COLUMN     "idHelpEn" VARCHAR(2000),
ADD COLUMN     "idHelpImagePath" VARCHAR(255),
ADD COLUMN     "noteAr" VARCHAR(1000),
ADD COLUMN     "noteEn" VARCHAR(1000),
ADD COLUMN     "noteEndsAt" TIMESTAMP(3),
ADD COLUMN     "regionNoteAr" VARCHAR(255),
ADD COLUMN     "regionNoteEn" VARCHAR(255),
ADD COLUMN     "termsAr" TEXT,
ADD COLUMN     "termsEn" TEXT;

-- CreateTable
CREATE TABLE "product_tags" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "labelEn" VARCHAR(30) NOT NULL,
    "labelAr" VARCHAR(30) NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "product_tags_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "product_faqs" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "questionEn" VARCHAR(300) NOT NULL,
    "questionAr" VARCHAR(300) NOT NULL,
    "answerEn" VARCHAR(3000) NOT NULL,
    "answerAr" VARCHAR(3000) NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "product_faqs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "product_steps" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "textEn" VARCHAR(500) NOT NULL,
    "textAr" VARCHAR(500) NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "product_steps_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "product_checkout_fields" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "kind" "CheckoutFieldKind" NOT NULL,
    "labelEn" VARCHAR(60),
    "labelAr" VARCHAR(60),
    "placeholder" VARCHAR(60),
    "required" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "product_checkout_fields_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "product_tags_productId_sortOrder_idx" ON "product_tags"("productId", "sortOrder");

-- CreateIndex
CREATE INDEX "product_faqs_productId_sortOrder_idx" ON "product_faqs"("productId", "sortOrder");

-- CreateIndex
CREATE INDEX "product_steps_productId_sortOrder_idx" ON "product_steps"("productId", "sortOrder");

-- CreateIndex
CREATE INDEX "product_checkout_fields_productId_sortOrder_idx" ON "product_checkout_fields"("productId", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "product_checkout_fields_productId_kind_key" ON "product_checkout_fields"("productId", "kind");

-- AddForeignKey
ALTER TABLE "product_tags" ADD CONSTRAINT "product_tags_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_faqs" ADD CONSTRAINT "product_faqs_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_steps" ADD CONSTRAINT "product_steps_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_checkout_fields" ADD CONSTRAINT "product_checkout_fields_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;
