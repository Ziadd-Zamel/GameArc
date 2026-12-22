-- CreateIndex
CREATE INDEX "orders_trackedAt_paidAt_idx" ON "orders"("trackedAt", "paidAt");

