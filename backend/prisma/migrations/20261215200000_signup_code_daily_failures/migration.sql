-- AlterTable: wrong sign-up codes per email per day (stops guessing across many codes)
ALTER TABLE "signup_email_codes" ADD COLUMN     "failures" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "failuresSince" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;
