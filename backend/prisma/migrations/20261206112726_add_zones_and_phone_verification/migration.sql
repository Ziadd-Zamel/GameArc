-- AlterTable
ALTER TABLE "users" ADD COLUMN     "isPhoneVerified" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "zoneId" TEXT;

-- CreateTable
CREATE TABLE "zones" (
    "id" TEXT NOT NULL,
    "code" VARCHAR(2) NOT NULL,
    "nameEn" VARCHAR(100) NOT NULL,
    "nameAr" VARCHAR(100) NOT NULL,
    "dialCode" VARCHAR(5) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "zones_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "zones_code_key" ON "zones"("code");

-- CreateIndex
CREATE INDEX "users_zoneId_idx" ON "users"("zoneId");

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_zoneId_fkey" FOREIGN KEY ("zoneId") REFERENCES "zones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Egypt is the only zone at launch; existing customers belong to it
INSERT INTO "zones" ("id", "code", "nameEn", "nameAr", "dialCode", "updatedAt")
VALUES (gen_random_uuid()::text, 'EG', 'Egypt', 'مصر', '+20', CURRENT_TIMESTAMP);

UPDATE "users" SET "zoneId" = (SELECT "id" FROM "zones" WHERE "code" = 'EG') WHERE "role" = 'USER';
