-- Steam games: how much the supplier's price is reduced now, so the store can show the price before Steam's sale.
-- Empty until the next refresh of the games fills it in
ALTER TABLE "topups" ADD COLUMN     "discountPercent" INTEGER;
