/**
 * Converts an amount between two currencies with USD-based rates (1 USD = rates[X] X).
 * Returns null when either currency has no rate.
 */
export function convertCurrency(
  amount: number,
  from: string,
  to: string,
  { rates }: ExchangeRates,
): number | null {
  const fromCode = from.toUpperCase();
  const toCode = to.toUpperCase();
  if (fromCode === toCode) return amount;
  const fromRate = fromCode === "USD" ? 1 : rates[fromCode];
  const toRate = toCode === "USD" ? 1 : rates[toCode];
  if (!fromRate || !toRate) return null;
  return (amount / fromRate) * toRate;
}
