/*
  Warnings:

  - You are about to drop the column `homeImagePath` on the `categories` table. All the data in the column will be lost.
  - You are about to drop the column `parentId` on the `categories` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "categories" DROP CONSTRAINT "categories_parentId_fkey";

-- DropIndex
DROP INDEX "categories_parentId_sortOrder_idx";

-- AlterTable
ALTER TABLE "categories" DROP COLUMN "homeImagePath",
DROP COLUMN "parentId";

-- CreateIndex
CREATE INDEX "categories_sortOrder_idx" ON "categories"("sortOrder");
