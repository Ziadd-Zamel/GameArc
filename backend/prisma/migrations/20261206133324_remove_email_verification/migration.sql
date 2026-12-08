-- Old email verification links can't be used any more
DELETE FROM "tokens" WHERE "type" = 'VERIFY_EMAIL';

-- AlterEnum
BEGIN;
CREATE TYPE "TokenType_new" AS ENUM ('RESET_PASSWORD');
ALTER TABLE "tokens" ALTER COLUMN "type" TYPE "TokenType_new" USING ("type"::text::"TokenType_new");
ALTER TYPE "TokenType" RENAME TO "TokenType_old";
ALTER TYPE "TokenType_new" RENAME TO "TokenType";
DROP TYPE "public"."TokenType_old";
COMMIT;

-- AlterTable
ALTER TABLE "users" DROP COLUMN "isEmailVerified";

