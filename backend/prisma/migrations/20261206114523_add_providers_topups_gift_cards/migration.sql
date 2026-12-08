-- CreateEnum
CREATE TYPE "SyncStatus" AS ENUM ('IDLE', 'RUNNING', 'FAILED');

-- CreateTable
CREATE TABLE "providers" (
    "id" TEXT NOT NULL,
    "slug" VARCHAR(50) NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "apiBaseUrl" VARCHAR(255) NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "settings" JSONB NOT NULL DEFAULT '{}',
    "syncStatus" "SyncStatus" NOT NULL DEFAULT 'IDLE',
    "syncStartedAt" TIMESTAMP(3),
    "lastSyncedAt" TIMESTAMP(3),
    "lastSyncError" VARCHAR(500),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "providers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "topups" (
    "id" TEXT NOT NULL,
    "parentId" TEXT,
    "slug" VARCHAR(120) NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "imageUrl" VARCHAR(500),
    "providerId" TEXT,
    "providerSku" VARCHAR(120),
    "providerPrice" DECIMAL(14,4),
    "providerCurrency" VARCHAR(10),
    "sellPrice" DECIMAL(12,3),
    "sellCurrency" VARCHAR(3),
    "inStock" BOOLEAN,
    "stockQuantity" INTEGER,
    "needsPlayerId" BOOLEAN,
    "needsServerId" BOOLEAN,
    "isActive" BOOLEAN NOT NULL DEFAULT false,
    "lastSyncedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "topups_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "gift_cards" (
    "id" TEXT NOT NULL,
    "providerId" TEXT NOT NULL,
    "providerSku" VARCHAR(120) NOT NULL,
    "slug" VARCHAR(120) NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "imageUrl" VARCHAR(500),
    "platform" VARCHAR(50),
    "regionCode" VARCHAR(30) NOT NULL,
    "regionName" VARCHAR(100),
    "denomination" DECIMAL(12,3),
    "denominationCurrency" VARCHAR(10),
    "providerPrice" DECIMAL(14,4),
    "providerCurrency" VARCHAR(10),
    "sellPrice" DECIMAL(12,3),
    "sellCurrency" VARCHAR(3) NOT NULL DEFAULT 'KWD',
    "inStock" BOOLEAN NOT NULL DEFAULT false,
    "stockQuantity" INTEGER,
    "isActive" BOOLEAN NOT NULL DEFAULT false,
    "lastSyncedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "gift_cards_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "providers_slug_key" ON "providers"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "topups_slug_key" ON "topups"("slug");

-- CreateIndex
CREATE INDEX "topups_parentId_idx" ON "topups"("parentId");

-- CreateIndex
CREATE INDEX "topups_providerId_isActive_idx" ON "topups"("providerId", "isActive");

-- CreateIndex
CREATE UNIQUE INDEX "topups_providerId_providerSku_key" ON "topups"("providerId", "providerSku");

-- CreateIndex
CREATE UNIQUE INDEX "gift_cards_slug_key" ON "gift_cards"("slug");

-- CreateIndex
CREATE INDEX "gift_cards_providerId_isActive_idx" ON "gift_cards"("providerId", "isActive");

-- CreateIndex
CREATE INDEX "gift_cards_regionCode_idx" ON "gift_cards"("regionCode");

-- CreateIndex
CREATE UNIQUE INDEX "gift_cards_providerId_providerSku_key" ON "gift_cards"("providerId", "providerSku");

-- AddForeignKey
ALTER TABLE "topups" ADD CONSTRAINT "topups_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "topups"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "topups" ADD CONSTRAINT "topups_providerId_fkey" FOREIGN KEY ("providerId") REFERENCES "providers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "gift_cards" ADD CONSTRAINT "gift_cards_providerId_fkey" FOREIGN KEY ("providerId") REFERENCES "providers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- The 3 fixed providers. Secrets are env vars (FOXRELOAD_API_KEY, GALAXYLINK_*, GAMESDROP_SHOP_TOKEN)
INSERT INTO "providers" ("id", "slug", "name", "apiBaseUrl", "settings", "updatedAt") VALUES
  (gen_random_uuid()::text, 'foxreload', 'FoxReload', 'https://public-api.foxreload.com', '{"language":"en","currency":"usd"}', CURRENT_TIMESTAMP),
  (gen_random_uuid()::text, 'galaxylink', 'GalaxyLink', 'https://api.galaxylink.gg', '{}', CURRENT_TIMESTAMP),
  (gen_random_uuid()::text, 'gamesdrop', 'GamesDrop', 'https://partner.gamesdrop.io', '{}', CURRENT_TIMESTAMP);
