-- The ID help (text and screenshot) was removed from products
ALTER TABLE "products" DROP COLUMN "idHelpEn",
DROP COLUMN "idHelpAr",
DROP COLUMN "idHelpImagePath";
