-- Sign-up SMS code: off until an SMS provider is set up
ALTER TABLE "store_settings" ADD COLUMN "requirePhoneOtp" BOOLEAN NOT NULL DEFAULT false;
