-- DropIndex
DROP INDEX "gift_cards_providerId_isActive_idx";

-- DropIndex
DROP INDEX "topups_providerId_isActive_idx";

-- AlterTable
ALTER TABLE "gift_cards" DROP COLUMN "isActive",
DROP COLUMN "sellCurrency",
DROP COLUMN "sellPrice";

-- AlterTable
ALTER TABLE "topups" DROP COLUMN "isActive",
DROP COLUMN "sellCurrency",
DROP COLUMN "sellPrice";

