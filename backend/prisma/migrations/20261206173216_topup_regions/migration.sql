-- DropIndex
DROP INDEX "topups_parentId_idx";

-- AlterTable
ALTER TABLE "topups" ADD COLUMN     "regionCode" VARCHAR(30),
ADD COLUMN     "regionName" VARCHAR(100);

-- CreateIndex
CREATE INDEX "topups_parentId_regionName_idx" ON "topups"("parentId", "regionName");
