-- AlterTable: the defaults only fill the existing Egypt row, then they are dropped
ALTER TABLE "zones" ADD COLUMN "currencyCode" VARCHAR(3) NOT NULL DEFAULT 'EGP',
ADD COLUMN "currencyEn" VARCHAR(50) NOT NULL DEFAULT 'Egyptian Pound',
ADD COLUMN "currencyAr" VARCHAR(50) NOT NULL DEFAULT 'جنيه مصري',
ADD COLUMN "isActive" BOOLEAN NOT NULL DEFAULT true;

ALTER TABLE "zones" ALTER COLUMN "currencyCode" DROP DEFAULT,
ALTER COLUMN "currencyEn" DROP DEFAULT,
ALTER COLUMN "currencyAr" DROP DEFAULT;

-- CreateIndex
CREATE INDEX "zones_isActive_idx" ON "zones"("isActive");
