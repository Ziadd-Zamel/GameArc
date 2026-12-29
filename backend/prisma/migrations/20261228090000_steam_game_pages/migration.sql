-- Steam games: screenshots and Steam's facts on the page, and a price that always follows the profit rules
ALTER TABLE "products" ADD COLUMN     "gameInfo" JSONB,
ADD COLUMN     "screenshotPaths" TEXT[] DEFAULT ARRAY[]::TEXT[];

ALTER TABLE "package_prices" ADD COLUMN     "autoPrice" BOOLEAN NOT NULL DEFAULT false;

-- Every Steam game follows the rules from now on. "autoMarginPct" is no longer read; a later release drops it
UPDATE "package_prices" SET "autoPrice" = true
FROM "product_packages" pk
JOIN "product_regions" r ON r."id" = pk."productRegionId"
JOIN "products" p ON p."id" = r."productId"
WHERE "package_prices"."packageId" = pk."id" AND p."kind" = 'STEAM_GAME';
