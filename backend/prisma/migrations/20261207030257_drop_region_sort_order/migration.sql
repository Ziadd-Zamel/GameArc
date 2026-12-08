-- DropIndex
DROP INDEX "regions_isActive_sortOrder_idx";

-- AlterTable
ALTER TABLE "regions" DROP COLUMN "sortOrder";

-- CreateIndex
CREATE INDEX "regions_isActive_idx" ON "regions"("isActive");

