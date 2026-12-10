-- AlterTable
ALTER TABLE "store_settings" ADD COLUMN     "aboutAr" TEXT,
ADD COLUMN     "aboutEn" TEXT,
ADD COLUMN     "announcementAr" VARCHAR(200),
ADD COLUMN     "announcementEn" VARCHAR(200),
ADD COLUMN     "announcementUrl" VARCHAR(255),
ADD COLUMN     "privacyAr" TEXT,
ADD COLUMN     "privacyEn" TEXT,
ADD COLUMN     "refundPolicyAr" TEXT,
ADD COLUMN     "refundPolicyEn" TEXT,
ADD COLUMN     "termsAr" TEXT,
ADD COLUMN     "termsEn" TEXT;

-- CreateTable
CREATE TABLE "home_slides" (
    "id" TEXT NOT NULL,
    "imagePath" VARCHAR(255) NOT NULL,
    "mobileImagePath" VARCHAR(255),
    "titleEn" VARCHAR(120),
    "titleAr" VARCHAR(120),
    "subtitleEn" VARCHAR(250),
    "subtitleAr" VARCHAR(250),
    "buttonEn" VARCHAR(40),
    "buttonAr" VARCHAR(40),
    "linkUrl" VARCHAR(255),
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "home_slides_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "home_slides_isActive_sortOrder_idx" ON "home_slides"("isActive", "sortOrder");

