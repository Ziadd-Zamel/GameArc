-- The first-purchase discount can differ by the order's size: one rule becomes a list of levels
ALTER TABLE "store_settings" ADD COLUMN "firstPurchaseLevels" JSONB NOT NULL DEFAULT '[]';

-- The rule set so far becomes the first level
UPDATE "store_settings" SET "firstPurchaseLevels" = jsonb_build_array(jsonb_build_object(
    'from', "firstPurchaseMinOrder",
    'to', NULL,
    'type', "firstPurchaseType",
    'value', "firstPurchaseValue",
    'maxDiscount', "firstPurchaseMaxDiscount"));

-- AlterTable
ALTER TABLE "store_settings" DROP COLUMN "firstPurchaseMaxDiscount",
DROP COLUMN "firstPurchaseMinOrder",
DROP COLUMN "firstPurchaseType",
DROP COLUMN "firstPurchaseValue";
