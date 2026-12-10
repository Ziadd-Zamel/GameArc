-- Last known provider balance, for the low-balance guard
ALTER TABLE "providers" ADD COLUMN "balance" DECIMAL(14,4),
ADD COLUMN "balanceCurrency" VARCHAR(10),
ADD COLUMN "balanceCheckedAt" TIMESTAMP(3);
