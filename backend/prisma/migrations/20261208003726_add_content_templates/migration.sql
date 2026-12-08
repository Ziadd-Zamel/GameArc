-- CreateEnum
CREATE TYPE "ContentTemplateKind" AS ENUM ('FAQ', 'STEPS');

-- CreateTable
CREATE TABLE "content_templates" (
    "id" TEXT NOT NULL,
    "kind" "ContentTemplateKind" NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "items" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "content_templates_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "content_templates_kind_name_key" ON "content_templates"("kind", "name");
