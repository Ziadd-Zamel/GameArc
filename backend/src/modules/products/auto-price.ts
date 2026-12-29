/**
 * The owner's profit on Steam games, in Egyptian pounds, by what the edition costs us. Every game follows it; no
 * price is typed by hand.
 */
const PROFITS: { below: number; profit: number }[] = [
  { below: 50, profit: 10 },
  { below: 100, profit: 20 },
  { below: 200, profit: 30 },
  { below: 400, profit: 50 },
  { below: 800, profit: 100 },
  { below: Infinity, profit: 120 },
];

/** What a Steam edition sells for: its cost and the profit, as a whole number rounded up */
export function autoPrice(cost: number) {
  const { profit } = PROFITS.find((p) => cost < p.below)!;
  return Math.ceil(Math.round((cost + profit) * 100) / 100);
}

/**
 * What the edition sells for when Steam's sale is over: the same profits on the cost without the sale. null when there
 * is no sale now.
 */
export function priceBeforeSale(cost: number, sale: { percent: number | null; endsAt: Date | null }) {
  const { percent, endsAt } = sale;
  if (!percent || percent < 0 || percent >= 100 || (endsAt && endsAt <= new Date())) return null;
  return autoPrice(cost / (1 - percent / 100));
}

/**
 * The price our own discount is taken from. An automatic price's compareAtPrice can be the one before Steam's sale, so
 * it is worked out from the cost.
 */
export function priceBeforeDiscount(
  row: { price: unknown; compareAtPrice: unknown; discountType: unknown; autoPrice: boolean },
  cost: number | null,
) {
  if (row.autoPrice && !row.discountType) return Number(row.price);
  if (row.autoPrice && cost !== null) return autoPrice(cost);
  return Number(row.compareAtPrice ?? row.price);
}
