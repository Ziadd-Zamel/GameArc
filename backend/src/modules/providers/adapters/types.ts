import type { OrderWait } from '@prisma/client';

/** A top-up package as one provider sells it, before it is written to the `topups` table. */
export type TopupItem = {
  sku: string;
  name: string;
  /** The game (parent row) this package belongs to, e.g. "PUBG Mobile" */
  gameName: string;
  /** Stable provider game identifier when the catalogue supplies one. */
  gameKey?: string;
  gameImageUrl: string | null;
  /** The game's tags at the provider, e.g. "popular", "fire" (trending) */
  gameTags: string[];
  /** Decimal as a string, e.g. "1.2500", or null when the provider gave none */
  price: string | null;
  currency: string | null;
  inStock: boolean | null;
  stockQuantity: number | null;
  needsPlayerId: boolean | null;
  needsServerId: boolean | null;
  /** Where it works, as the provider names it ("Global", "Indonesia"); null when the provider doesn't say */
  regionName: string | null;
  /** ISO country / area code for regionName when there is one (see regionCodeFor) */
  regionCode: string | null;
};

/** A gift card / voucher / key SKU, before it is written to the `gift_cards` table. */
export type GiftCardItem = {
  sku: string;
  name: string;
  imageUrl: string | null;
  platform: string | null;
  /** The brand's tags at the provider, e.g. "popular", "fire" (trending) */
  tags: string[];
  regionCode: string;
  regionName: string | null;
  denomination: string | null;
  denominationCurrency: string | null;
  price: string | null;
  currency: string | null;
  inStock: boolean;
  stockQuantity: number | null;
};

export type CatalogBatch = { topups: TopupItem[]; giftCards: GiftCardItem[] };

export type ProviderConfig = {
  apiBaseUrl: string;
  /** providers.settings (non-secret options) */
  settings: Record<string, unknown>;
};

/** Our money at the provider in one currency. Decimals as strings, e.g. "125.5000". */
export type ProviderBalance = {
  currency: string;
  /** What can be spent now */
  available: string;
  /** Held for orders still in progress */
  reserved: string;
  /** From top-ups that haven't landed yet */
  pending: string;
};

export type ProviderBalances = {
  /** The currency orders are paid in (the catalog's price currency); the low-balance alert compares against it */
  currency: string;
  balances: ProviderBalance[];
};

export interface ProviderAdapter extends Partial<OrderAdapter> {
  /** The provider tags games / brands as popular or trending, so the dashboard can filter by it */
  hasTags?: boolean;
  /** The provider has no test mode (every order is real): test-mode orders skip it (player checks buy nothing, so they don't) */
  noTestMode?: boolean;
  /** True while the provider may not sell for real here (its test mode, or a server that isn't Production): real customer orders skip it */
  testOnly?: () => boolean;
  /** SKUs whose test orders are played out inside the adapter, though the provider itself has no test mode */
  simulates?: (sku: string) => boolean;
  /** Sync the catalog at most this often, whatever PROVIDER_SYNC_INTERVAL_MINUTES says (tight daily API limits) */
  minSyncIntervalMinutes?: number;
  /** One top-up order can buy several units for the same player: a double goes as one order of 2. Else one order each */
  topupQuantity?: boolean;
  /** True when the provider's secrets are set in env */
  isConfigured(): boolean;
  /** Walks the provider's whole catalog, a page at a time, so a big catalog never sits in memory at once */
  fetchCatalog(config: ProviderConfig): AsyncGenerator<CatalogBatch>;
  /** Our account balance at the provider. Left out when the provider's API doesn't report it. */
  fetchBalance?(config: ProviderConfig): Promise<ProviderBalances>;
}

// ── Orders ──────────────────────────────────────────────────────────────

/** What the customer typed at checkout, in our own words; each provider maps them to its fields */
export type OrderFields = {
  playerId?: string;
  serverId?: string;
  username?: string;
  email?: string;
  phone?: string;
  /** A game account password, for login top-ups only */
  password?: string;
  /** A Steam quick invite link (Steam gifts) */
  steamInvite?: string;
  /** The country of that Steam account (ISO code): decides the region the gift is sent in */
  steamCountry?: string;
};

export type PlaceOrderInput = {
  /** Which table the SKU comes from */
  kind: 'topup' | 'giftCard';
  sku: string;
  /** Ours, unique per attempt (≤ 36 chars, [A-Za-z0-9_-]). A repeat with it never buys twice */
  transactionId: string;
  fields: OrderFields;
  /** Units to buy in this one order (1 when left out). More only for top-ups of a provider with topupQuantity */
  quantity?: number;
  /** The price of one unit we last synced, in the provider's currency; the live price may not be higher than this by more than maxIncreasePct */
  expectedPrice: string | null;
  maxIncreasePct: number;
  /** Buy the provider's test item / a mock order instead; nothing real is bought */
  testMode: boolean;
};

/**
 * - COMPLETED: delivered (codes for gift cards)
 * - PROCESSING: accepted, check again later
 * - REJECTED: refused before anything was charged (out of stock, price up, bad player ID): safe to try the next provider
 * - FAILED: accepted, then failed at the provider (the provider refunds it): safe to try the next provider
 * - UNKNOWN: no clear answer (timeout, provider error): may have been bought, so never try another provider until checked
 */
export type OrderState = 'COMPLETED' | 'PROCESSING' | 'REJECTED' | 'FAILED' | 'UNKNOWN';

export type OrderResult = {
  state: OrderState;
  providerOrderId: string | null;
  /** Delivered codes / keys. Never logged */
  codes: string[];
  /** Units that arrived, when fewer than asked */
  delivered?: number;
  /** What the provider charged per unit, in its currency */
  price: string | null;
  currency: string | null;
  error: string | null;
  /** Only the customer can move the order on: accept the gift (PROCESSING), or send another invite link (REJECTED, FAILED) */
  waitingFor?: OrderWait;
};

export type CheckOrderInput = {
  kind: 'topup' | 'giftCard';
  transactionId: string;
  providerOrderId: string | null;
  sku?: string;
  /** Units the order was placed for (1 when left out) */
  quantity?: number;
  testMode: boolean;
};

export type PlayerCheck = {
  /** null = the provider couldn't tell (not supported for this game, or the check is down) */
  valid: boolean | null;
  playerName: string | null;
  message: string | null;
  /** The provider has no check for this game (asking again won't help), unlike a check that is down */
  unsupported?: true;
};

export type ServerOption = { label: string; value: string };

/** What a provider adapter can do with orders. Each is left out when the provider's API doesn't offer it. */
export interface OrderAdapter {
  /** The regions a Steam gift can be sent in now; null when the item is not one */
  fetchGiftRegions?(config: ProviderConfig, sku: string): Promise<Set<string> | null>;
  /** Refresh provider price and availability before a customer payment. Throws when the offer is unavailable. */
  quoteOrder?(
    input: Pick<PlaceOrderInput, 'kind' | 'sku' | 'fields' | 'expectedPrice' | 'maxIncreasePct'>,
    quantity: number,
    config: ProviderConfig,
  ): Promise<void>;
  placeOrder(config: ProviderConfig, input: PlaceOrderInput): Promise<OrderResult>;
  checkOrder(config: ProviderConfig, input: CheckOrderInput): Promise<OrderResult>;
  verifyPlayer?(
    config: ProviderConfig,
    input: { kind: 'topup' | 'giftCard'; sku: string; fields: OrderFields },
  ): Promise<PlayerCheck>;
  fetchServers?(config: ProviderConfig, input: { sku: string }): Promise<ServerOption[]>;
}
