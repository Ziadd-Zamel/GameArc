-- CreateIndex
CREATE INDEX "activity_logs_actorId_createdAt_idx" ON "activity_logs"("actorId", "createdAt");

-- CreateIndex
CREATE INDEX "order_attempts_providerId_idx" ON "order_attempts"("providerId");

-- CreateIndex
CREATE INDEX "order_attempts_topupId_idx" ON "order_attempts"("topupId");

-- CreateIndex
CREATE INDEX "order_attempts_giftCardId_idx" ON "order_attempts"("giftCardId");

-- CreateIndex
CREATE INDEX "orders_productId_createdAt_idx" ON "orders"("productId", "createdAt");

-- CreateIndex
CREATE INDEX "orders_packageId_idx" ON "orders"("packageId");

-- CreateIndex
CREATE INDEX "orders_zoneId_idx" ON "orders"("zoneId");
