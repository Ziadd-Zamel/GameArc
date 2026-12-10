-- AlterTable
ALTER TABLE "categories" DROP COLUMN "showOnHome";

-- AlterTable
ALTER TABLE "products" DROP COLUMN "showOnHome";

-- AlterTable
ALTER TABLE "store_settings" DROP COLUMN "aboutAr",
DROP COLUMN "aboutEn",
DROP COLUMN "privacyAr",
DROP COLUMN "privacyEn",
DROP COLUMN "refundPolicyAr",
DROP COLUMN "refundPolicyEn",
DROP COLUMN "termsAr",
DROP COLUMN "termsEn";

