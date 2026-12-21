/** Can fulfil an order now: in stock, at an active provider, with a price we can compare */
export const usable = (o: PackageOffer) =>
  (o.inStock === true || (o.inStock === null && o.provider.slug === "g2bulk")) &&
  o.provider.isActive &&
  o.priceUsd !== null;

/** The item an order goes to: the cheapest usable one */
export function bestOffer(offers: PackageOffer[]) {
  return offers.filter(usable).sort((a, b) => a.priceUsd! - b.priceUsd!)[0] ?? null;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

/** Cost, profit and margin in a zone's currency, for a typed price */
export function profitOf(price: number | null, costUsd: number | null, rate: number | null) {
  if (price === null || costUsd === null || rate === null) return null;
  const cost = round2(costUsd * rate);
  const profit = round2(price - cost);
  return {
    cost,
    profit,
    marginPct: price > 0 ? Math.round((profit / price) * 1000) / 10 : null,
  };
}

/**
 * The picture the store shows for a package: its own, else its group's, else its region's,
 * else the product's
 */
export function packageImage(
  pack: Pick<ProductPackage, "imageUrl" | "groupId">,
  groups: PackageGroup[],
  link: Pick<ProductRegionItem, "imageUrl">,
  productImageUrl: string | null,
) {
  return (
    pack.imageUrl ?? groups.find((g) => g.id === pack.groupId)?.imageUrl ?? link.imageUrl ?? productImageUrl
  );
}
