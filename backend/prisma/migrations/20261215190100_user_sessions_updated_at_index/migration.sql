-- CreateIndex: the hourly auth cleanup finds old sessions by it
CREATE INDEX "user_sessions_updatedAt_idx" ON "user_sessions"("updatedAt");
