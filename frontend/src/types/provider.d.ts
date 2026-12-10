/* A wholesale provider (FoxReload, GalaxyLink, GamesDrop, FazerCards). Its API keys live in the backend env, never here. */
declare type ProviderSyncStatus = "IDLE" | "RUNNING" | "FAILED";

declare type Provider = {
  id: string;
  slug: string;
  name: string;
  apiBaseUrl: string;
  isActive: boolean;
  /** false = the backend has no API keys for it, so it can't sync */
  isConfigured: boolean;
  syncStatus: ProviderSyncStatus;
  syncStartedAt: string | null;
  lastSyncedAt: string | null;
  lastSyncError: string | null;
  topupsCount: number;
  giftCardsCount: number;
  /** Our packages linked to at least one of its top-ups or gift cards */
  packagesCount: number;
  /** The provider's API reports our balance */
  supportsBalance: boolean;
  /** The provider tags games / brands as popular or trending (the list can be filtered by it) */
  supportsTags: boolean;
  /** Warn when the available balance drops below this (decimal string, provider's price currency) */
  lowBalanceAlert: string | null;
};

/** Our money at a provider in one currency. Decimals as strings. */
declare type ProviderBalance = {
  currency: string;
  /** Can be spent now */
  available: string;
  /** Held for orders in progress */
  reserved: string;
  /** From top-ups that haven't landed yet */
  pending: string;
};

declare type ProviderBalances = {
  /** The currency orders are paid in; the low-balance alert is in it */
  currency: string;
  balances: ProviderBalance[];
  checkedAt: string;
};

/** Money comes from the API as decimal strings, e.g. "4.7500" */
declare type ProviderTopup = {
  id: string;
  name: string;
  providerSku: string;
  providerPrice: string | null;
  providerCurrency: string | null;
  inStock: boolean | null;
  stockQuantity: number | null;
  needsPlayerId: boolean | null;
  needsServerId: boolean | null;
  /** Where it works, as the provider names it ("Global", "Indonesia"); null before the first sync that kept it */
  regionName: string | null;
  regionCode: string | null;
  lastSyncedAt: string | null;
  /** The game this package belongs to */
  parent: { id: string; name: string; imageUrl: string | null } | null;
};

declare type ProviderGiftCard = {
  id: string;
  name: string;
  imageUrl: string | null;
  providerSku: string;
  platform: string | null;
  regionCode: string;
  regionName: string | null;
  denomination: string | null;
  denominationCurrency: string | null;
  providerPrice: string | null;
  providerCurrency: string | null;
  inStock: boolean;
  stockQuantity: number | null;
  lastSyncedAt: string | null;
};

/** A region one brand's cards or one game's packages are sold for */
declare type ProviderRegion = CatalogGroupCountsBase & {
  /** The `region` URL value: the code for gift cards ("US"), the provider's name for top-ups ("Indonesia") */
  key: string;
  /** ISO country or area code ("US", "EU", "GLB"); null when the region isn't one ("KH/MY/PH/SG") */
  regionCode: string | null;
  regionName: string | null;
};

/** A region with its name in the dashboard's language (named on the server) */
declare type CatalogRegion = ProviderRegion & {
  name: string;
  /** The flag as an SVG data URL; null for areas and unknown codes */
  flag: string | null;
};

declare type ProviderCatalogTab = "topups" | "gift-cards";

declare type CatalogGroupCountsBase = {
  total: number;
  inStock: number;
};

/** Counts of the items in one game (top-ups) or brand (gift cards) */
declare type CatalogGroupCounts = CatalogGroupCountsBase & {
  /** The provider tags it as popular */
  popular: boolean;
  /** The provider tags it as trending ("fire") */
  trending: boolean;
};

/** A game: the parent of top-up packages */
declare type ProviderGame = CatalogGroupCounts & {
  id: string;
  name: string;
  imageUrl: string | null;
};

/** A gift card brand/platform, e.g. "Steam", "Apple" */
declare type ProviderBrand = CatalogGroupCounts & {
  platform: string;
  imageUrl: string | null;
};
