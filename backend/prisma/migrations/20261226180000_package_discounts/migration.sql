-- How a package's discount was set: a percentage or an amount off. The price itself already holds the result.
ALTER TABLE "package_prices" ADD COLUMN "discountType" "DiscountType",
ADD COLUMN "discountValue" DECIMAL(14,2);
