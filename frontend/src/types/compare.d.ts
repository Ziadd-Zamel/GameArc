/* Compare: one search across every provider's synced catalog, the same pack lined up per region */

declare type CompareKind = "all" | "topups" | "gift_cards";

/** One provider's offer of a pack. Prices are decimal strings in the provider's currency. */
declare type CompareOffer = {
  id: string;
  kind: "topup" | "gift_card";
  providerId: string;
  /** The provider's own name for it */
  name: string;
  /** The game (top-ups) or brand (gift cards) the provider files it under */
  family: string | null;
  imageUrl: string | null;
  providerSku: string;
  price: string | null;
  currency: string | null;
  /** The price in USD, comparable across currencies; null when it can't be converted */
  priceUsd: number | null;
  inStock: boolean | null;
  stockQuantity: number | null;
  regionCode: string | null;
  regionName: string | null;
  denomination: string | null;
  denominationCurrency: string | null;
  needsPlayerId: boolean | null;
  needsServerId: boolean | null;
  lastSyncedAt: string | null;
  /** Where it really works, read from its name, game, currency and stored region */
  region: string;
};

/** The same pack at one or more providers; offers in stock and cheapest first */
declare type ComparePack = {
  key: string;
  kind: "topup" | "gift_card";
  title: string;
  /** The game or brand, as most providers spell it */
  game: string | null;
  /** Its biggest number, to list packs small to large */
  amount: number;
  imageUrl: string | null;
  providerIds: string[];
  /** The cheapest offer in stock (the cheapest listed when none is) */
  bestPriceUsd: number | null;
  highestPriceUsd: number | null;
  inStock: boolean;
  relevance: number;
  offers: CompareOffer[];
};

/** All packs of one region, whichever provider they came from */
declare type CompareRegion = {
  /** "TR", "GLB", "EU", or a few countries sold as one ("MY/SG") */
  code: string;
  providerIds: string[];
  /** Packs at two or more providers */
  comparable: number;
  relevance: number;
  packs: ComparePack[];
};

declare type CompareProvider = {
  id: string;
  slug: string;
  name: string;
  isActive: boolean;
  lastSyncedAt: string | null;
};

declare type CompareResult = {
  search: string;
  providers: CompareProvider[];
  offerCount: number;
  packCount: number;
  /** More matched than is shown: a more precise search shows the rest */
  truncated: boolean;
  ratesUpdatedAt: string | null;
  regions: CompareRegion[];
};

/** A region named and flagged on the server */
declare type CompareRegionView = CompareRegion & {
  label: Pick<CatalogRegion, "regionCode" | "name" | "flag">;
};
