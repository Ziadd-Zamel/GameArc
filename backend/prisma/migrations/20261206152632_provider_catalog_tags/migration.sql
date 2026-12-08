-- AlterTable
ALTER TABLE "gift_cards" ADD COLUMN     "tags" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- AlterTable
ALTER TABLE "topups" ADD COLUMN     "tags" TEXT[] DEFAULT ARRAY[]::TEXT[];
