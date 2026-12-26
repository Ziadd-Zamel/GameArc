-- CreateEnum
CREATE TYPE "OrderWait" AS ENUM ('ACCEPT_GIFT', 'NEW_INVITE');

-- AlterEnum
ALTER TYPE "ProductKind" ADD VALUE 'STEAM_GAME';

-- AlterEnum
ALTER TYPE "CheckoutFieldKind" ADD VALUE 'STEAM_INVITE';

-- AlterTable
ALTER TABLE "topups" ADD COLUMN     "priceEndsAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "products" ADD COLUMN     "steamAppId" INTEGER;

-- AlterTable
ALTER TABLE "package_prices" ADD COLUMN     "autoMarginPct" DECIMAL(5,2);

-- AlterTable
ALTER TABLE "orders" ADD COLUMN     "waitingFor" "OrderWait";

-- CreateIndex
CREATE UNIQUE INDEX "products_steamAppId_key" ON "products"("steamAppId");

