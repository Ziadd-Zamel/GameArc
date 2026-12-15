-- AlterTable: wrong codes per account per day (stops guessing across many codes)
ALTER TABLE "email_challenges" ADD COLUMN     "failures" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "failuresSince" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;
