-- CreateEnum
CREATE TYPE "ActivityLevel" AS ENUM ('INFO', 'WARNING', 'ERROR');

-- CreateTable
CREATE TABLE "activity_logs" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "area" VARCHAR(20) NOT NULL,
    "action" VARCHAR(60) NOT NULL,
    "level" "ActivityLevel" NOT NULL DEFAULT 'INFO',
    "message" VARCHAR(500) NOT NULL,
    "actorId" TEXT,
    "actorName" VARCHAR(150),
    "targetType" VARCHAR(30),
    "targetId" VARCHAR(100),
    "targetLabel" VARCHAR(200),
    "ip" VARCHAR(64),
    "details" JSONB,

    CONSTRAINT "activity_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "activity_logs_createdAt_idx" ON "activity_logs"("createdAt");

-- CreateIndex
CREATE INDEX "activity_logs_area_createdAt_idx" ON "activity_logs"("area", "createdAt");

-- CreateIndex
CREATE INDEX "activity_logs_level_createdAt_idx" ON "activity_logs"("level", "createdAt");

-- CreateIndex
CREATE INDEX "activity_logs_targetId_idx" ON "activity_logs"("targetId");

-- AddForeignKey
ALTER TABLE "activity_logs" ADD CONSTRAINT "activity_logs_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

