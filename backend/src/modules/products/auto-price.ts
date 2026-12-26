/**
 * The owner's profit on Steam games, in Egyptian pounds, by what the edition costs us. Every game follows it; no
 * price is typed by hand.
 */
const PROFITS: { below: number; profit: number }[] = [
  { below: 50, profit: 10 },
  { below: 100, profit: 20 },
  { below: 200, profit: 30 },
  { below: 400, profit: 50 },
  { below: Infinity, profit: 100 },
];

/** What a Steam edition sells for: its cost and the profit, as a whole number rounded up */
export function autoPrice(cost: number) {
  const { profit } = PROFITS.find((p) => cost < p.below)!;
  return Math.ceil(Math.round((cost + profit) * 100) / 100);
}
