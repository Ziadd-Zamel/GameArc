import { env } from '../../../config/env';
import { codesFrom, priceJumped, result, writeFailure } from './orders';
import type {
  CatalogBatch,
  CheckOrderInput,
  OrderAdapter,
  OrderFields,
  OrderResult,
  PlaceOrderInput,
  ProviderAdapter,
  ProviderBalances,
  ProviderConfig,
  ServerOption,
} from './types';
import {
  ProviderError,
  bool,
  decimal,
  errorMessage,
  int,
  isObject,
  logSample,
  pickArray,
  regionCodeFor,
  requestJson,
  str,
} from './utils';

/**
 * GamesDrop Partner API (docs: gamesdrop.io, "Partner API"): POST /api/v1/offers/sync {limit ≤ 5000, page} with
 * `Authorization: <shop token>`. It answers `{count, rows}`, one row per offer group; `offerGroupId` is the SKU we sell
 * (the offerId of every later call). Errors can come with HTTP 200 as `{error: {code, message}}`.
 * Offers that need the player's game ID are direct top-ups; the rest deliver a code (gift cards, game keys).
 * Rows carry no image. `regionCode` / `regionName` are optional ("when available"): when a row has none, the region is
 * read from the product name ("Playstation Network US", "Mobile Legends Russia FIAT"). The rest of the name is
 * the brand or game either way.
 * Offer group 999 is the provider's test offer and is never part of the catalog.
 */
const NAME = 'GamesDrop';
/** The API allows 5000, but pages that big can take over a minute to build; smaller ones stay quick */
const PAGE_SIZE = 1000;
const MAX_PAGES = 500;
const TEST_OFFER_GROUP = '999';
/** The key GamesDrop's test offer returns ("TEST_KEY_…"): never a real customer's code */
const TEST_KEY = /^TEST_KEY/i;

/** GAMESDROP_TEST_MODE: only "false" buys for real; empty or anything else orders the test offer only */
export const gamesdropTestMode = () => env.GAMESDROP_TEST_MODE !== 'false';
/** Single-game keys ("… Steam CD Key", "… PS5 CD Key"): tens of thousands of one-item "brands" we don't sell */
const GAME_KEY = /\bCD[ -]?Key\b/i;

/** Two-letter words in product names that are ISO codes but almost never mean a country there (CD Key, Tower Defense, RPG Maker MV, EA Play) */
const NOT_REGIONS = new Set(['CD', 'VI', 'LI', 'PS', 'TV', 'AI', 'MC', 'EA', 'TD', 'MV', 'AT']);
const REGION_WORDS: Record<string, string> = {
  UK: 'GB',
  GLOBAL: 'GLB',
  WW: 'WW',
  WORLDWIDE: 'WW',
  EU: 'EU',
  LATAM: 'LATAM',
  MENA: 'MENA',
};
const regionNames = new Intl.DisplayNames(['en'], { type: 'region' });
const AREA_NAMES: Record<string, string> = {
  GLB: 'Global',
  WW: 'Worldwide',
  EU: 'Europe',
  LATAM: 'Latin America',
  MENA: 'MENA',
  NA: 'North America',
  AMER: 'Americas',
  SEA: 'Southeast Asia',
  ROW: 'Rest of the world',
  OTH: 'Other regions',
  CIS: 'CIS',
  EMEA: 'EMEA',
};
/** Areas GamesDrop writes in brackets ("Bleach: Soul Resonance (Americas)"); only matched inside brackets */
const BRACKET_AREAS: Record<string, string> = {
  americas: 'AMER',
  sea: 'SEA',
  'southeast asia': 'SEA',
  international: 'WW',
};

/** English name for a region code; areas Intl doesn't know ("LATAM") keep their own */
function regionName(code: string): string {
  if (AREA_NAMES[code]) return AREA_NAMES[code];
  try {
    return regionNames.of(code) ?? code;
  } catch {
    return code;
  }
}

/** A word that names a region by code ("US", "EU", "UK", "Global"), as its code */
function codeWord(word: string): string | null {
  const upper = word.toUpperCase();
  if (REGION_WORDS[upper])
    return word === upper || upper === 'GLOBAL' || upper === 'WORLDWIDE' ? REGION_WORDS[upper] : null;
  if (!/^[A-Z]{2}$/.test(word) || NOT_REGIONS.has(word)) return null;
  try {
    const name = regionNames.of(word);
    return name && name !== word ? word : null;
  } catch {
    return null;
  }
}

/**
 * Splits a product name into the brand / game and its region:
 * "Playstation Network US" → {US}, "Valkyria Chronicles 4 TR XBOX One CD Key" → {TR},
 * "Mobile Legends Russia FIAT" → {RU, "Russia"}, "Amar (MENA)" → {MENA}. A name without a region is global.
 */
export function splitProductName(productName: string): { base: string; code: string; name: string } {
  // A region in brackets ("(MENA)", "(Europe)", "(MX)"). Most brackets are something else: "(2023)", "(5 Devices)"
  for (const match of productName.matchAll(/\(([^()]+)\)/g)) {
    const inner = match[1]!.trim();
    const code = BRACKET_AREAS[inner.toLowerCase()] ?? regionCodeFor(inner) ?? codeWord(inner);
    if (!code) continue;
    const base = productName
      .replace(match[0], ' ')
      .replace(/\s+FIAT$/i, '')
      .replace(/\s+/g, ' ')
      .trim();
    return { base: base || productName, code, name: regionName(code) };
  }

  const words = productName
    .replace(/\s+FIAT$/i, '')
    .split(/\s+/)
    .filter(Boolean);
  const done = (from: number, count: number, code: string, name: string) => ({
    base: [...words.slice(0, from), ...words.slice(from + count)].join(' ') || productName,
    code,
    name,
  });

  // A country or area written out at the end ("Russia", "Saudi Arabia", "Global")
  for (const count of [3, 2, 1]) {
    if (words.length <= count) continue;
    const tail = words.slice(-count).join(' ');
    const code = regionCodeFor(tail);
    if (code) return done(words.length - count, count, code, tail);
  }
  // A code anywhere, the last one winning ("… EU XBOX One CD Key")
  for (let i = words.length - 1; i >= 0; i--) {
    const code = codeWord(words[i]!);
    if (code) return done(i, 1, code, regionName(code));
  }
  return { base: words.join(' ') || productName, code: 'GLB', name: 'Global' };
}

/** "USA $10", "€25", "500 TRY" → face value; the currency only when the name makes it certain */
export function denominationFrom(
  name: string,
  regionCode: string,
): { value: string | null; currency: string | null } {
  const coded = /(\d[\d,]*(?:\.\d+)?)\s?([A-Z]{3})\b/.exec(name);
  if (coded && !['CD', 'KEY'].includes(coded[2]!)) {
    return { value: decimal(coded[1]!.replace(/,/g, '')), currency: coded[2]! };
  }
  const symbol = /([$€£])\s?(\d[\d,]*(?:\.\d+)?)/.exec(name);
  if (!symbol) return { value: null, currency: null };
  const currency = symbol[1] === '€' ? 'EUR' : symbol[1] === '£' ? 'GBP' : regionCode === 'US' ? 'USD' : null;
  return { value: decimal(symbol[2]!.replace(/,/g, '')), currency };
}

/** GamesDrop can answer HTTP 200 with `{error: {code, message}}` (e.g. SERVICE_UNAVAILABLE): that's a failure */
function checkError(body: unknown) {
  if (isObject(body) && body.error) throw new ProviderError(NAME, errorMessage(body) ?? 'request failed');
}

export const gamesdrop: ProviderAdapter = {
  /** It has a daily request limit, shared with orders and player checks: four syncs a day leave room for those */
  minSyncIntervalMinutes: 6 * 60,
  isConfigured: () => Boolean(env.GAMESDROP_SHOP_TOKEN),
  testOnly: () => gamesdropTestMode(),

  /** GET /api/v1/offers/balance: {balance, draftBalance, isPostpaid, currency: {code}} */
  async fetchBalance({ apiBaseUrl }: ProviderConfig): Promise<ProviderBalances> {
    const base = apiBaseUrl.replace(/\/+$/, '');
    const body = await requestJson(NAME, `${base}/api/v1/offers/balance`, {
      headers: { Authorization: env.GAMESDROP_SHOP_TOKEN ?? '' },
    });
    checkError(body);
    const row = isObject(body) ? body : {};
    const currency = (str(isObject(row.currency) ? row.currency.code : row.currency) ?? 'USD')
      .toUpperCase()
      .slice(0, 10);
    const available = decimal(row.balance);
    if (available === null) {
      logSample(NAME, 'balance', row);
      throw new ProviderError(NAME, "the balance answer couldn't be read");
    }
    // draftBalance isn't money on hold for our orders (the docs say not to read anything into it)
    return { currency, balances: [{ currency, available, reserved: '0', pending: '0' }] };
  },

  async *fetchCatalog({ apiBaseUrl }: ProviderConfig): AsyncGenerator<CatalogBatch> {
    const base = apiBaseUrl.replace(/\/+$/, '');
    const seen = new Set<string>();

    for (let page = 1; page <= MAX_PAGES; page++) {
      const body = await requestJson(
        NAME,
        `${base}/api/v1/offers/sync`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: env.GAMESDROP_SHOP_TOKEN ?? '' },
          body: JSON.stringify({ limit: PAGE_SIZE, page }),
        },
        { timeoutMs: 90_000, read: true },
      );
      checkError(body);
      const total = isObject(body) ? int(body.count) : null;
      const rows = pickArray(body, ['rows', 'offers', 'items']);
      if (page === 1 && rows[0]) logSample(NAME, 'offer', rows[0]);

      const batch: CatalogBatch = { topups: [], giftCards: [] };
      for (const r of rows) {
        const sku = str(r.offerGroupId);
        if (!sku || sku === TEST_OFFER_GROUP || seen.has(sku)) continue;
        seen.add(sku);

        const productName = str(r.productName) ?? 'Other';
        if (GAME_KEY.test(productName)) continue;
        const name = (str(r.offerGroupName) ?? productName).slice(0, 255);
        // The row's own region when it has one, else the one in the product name
        const parsed = splitProductName(productName);
        const apiRegionCode = str(r.regionCode)?.toUpperCase().slice(0, 30) ?? null;
        const region = {
          base: parsed.base,
          code: apiRegionCode ?? parsed.code,
          name: str(r.regionName) ?? (apiRegionCode ? regionName(apiRegionCode) : parsed.name),
        };
        const price = decimal(r.price);
        const currency = str(r.currency)?.toUpperCase().slice(0, 10) ?? null;
        const stockQuantity = int(r.selectedTextStock, r.selectedKeyStock);
        const inStock = price !== null && (bool(r.inStock) ?? true) && stockQuantity !== 0;

        if (bool(r.isRequiredGameUserId)) {
          batch.topups.push({
            sku,
            name,
            gameName: region.base,
            gameImageUrl: null,
            gameTags: [],
            price,
            currency,
            inStock,
            stockQuantity,
            needsPlayerId: true,
            needsServerId: bool(r.isRequiredGameServerId) ?? false,
            regionName: region.name.slice(0, 100),
            regionCode: region.code,
          });
        } else {
          const denomination = denominationFrom(name, region.code);
          batch.giftCards.push({
            sku,
            name,
            imageUrl: null,
            platform: region.base.slice(0, 50),
            tags: [],
            regionCode: region.code,
            regionName: null,
            denomination: denomination.value,
            denominationCurrency: denomination.currency,
            price,
            currency,
            inStock,
            stockQuantity,
          });
        }
      }
      yield batch;

      // `count` is the number of groups; some are dropped after availability checks, so a short page
      // isn't necessarily the last one
      if (rows.length === 0 || (total !== null ? page * PAGE_SIZE >= total : rows.length < PAGE_SIZE)) break;
    }
  },
};

// ── Orders ──────────────────────────────────────────────────────────────
// find-one (live price) → create-order {offerId, price, transactionId, customer} → order-status until final.
// Test mode buys offer 999 ("TEST OFFER GROUP"): always valid, completes with a TEST key, charges nothing.

/** Answers the provider gives for orders: errors that mean "not bought" vs "outcome unknown" */
const REFUSED = new Set([
  'INVALID_TOKEN',
  'PERMISSION_DENIED',
  'INVALID_REQUEST_BODY',
  'OFFER_NOT_FOUND',
  'WRONG_PRICE',
  'NOT_ENOUGH_BALANCE',
  'INSUFFICIENT_BALANCE',
]);

function post(base: string, path: string, body: unknown, read = false) {
  return requestJson(
    NAME,
    `${base.replace(/\/+$/, '')}${path}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: env.GAMESDROP_SHOP_TOKEN ?? '' },
      body: JSON.stringify(body),
    },
    { read },
  );
}

const errorCode = (body: unknown) =>
  isObject(body) && isObject(body.error) ? (str(body.error.code)?.toUpperCase() ?? 'ERROR') : null;

/** SUBMITTED/PROCESSING → still going; COMPLETED/DELIVERED → done; CANCELED/FAILED/REFUND → failed */
function fromOrder(body: Record<string, unknown>): OrderResult {
  const status = str(body.status)?.toUpperCase() ?? '';
  const extra = {
    providerOrderId: str(body.orderId, body.order_id),
    price: decimal(body.price),
    currency: str(body.currency)?.toUpperCase().slice(0, 10) ?? null,
  };
  if (status === 'COMPLETED' || status === 'DELIVERED') {
    const items = pickArray(body.fulfillmentItems, []);
    const codes = codesFrom(body.key, body.keys, ...items.map((i) => i.key ?? i.code));
    // Image keys aren't stored: support delivers those by hand
    const imageOnly = codes.length === 0 && items.some((i) => i.contentBase64);
    return result('COMPLETED', {
      ...extra,
      codes,
      error: imageOnly ? 'Delivered as an image: get it from the GamesDrop dashboard' : null,
    });
  }
  if (['CANCELED', 'CANCELLED', 'FAILED', 'REFUND', 'REFUNDED'].includes(status)) {
    return result('FAILED', {
      ...extra,
      error: str(body.failureReason, body.message) ?? `GamesDrop: ${status}`,
    });
  }
  return result('PROCESSING', extra);
}

/**
 * The answer must be the kind of order we placed. A real order answered as the test offer (group 999 or a
 * TEST_KEY_ key) is failed, so a test key never reaches a customer (nothing real was bought, the next supplier
 * may try). A test order answered as another offer is failed too: support checks what was bought.
 */
function asPlaced(body: Record<string, unknown>, res: OrderResult, testOrder: boolean): OrderResult {
  const group = str(body.offerGroupId, body.offerId);
  const testAnswer = group === TEST_OFFER_GROUP || res.codes.some((c) => TEST_KEY.test(c));
  if (!testOrder && testAnswer) {
    return result('FAILED', {
      providerOrderId: res.providerOrderId,
      error: 'GamesDrop answered with its test offer (999 / TEST_KEY) for a real order: not delivered',
    });
  }
  if (testOrder && group !== null && group !== TEST_OFFER_GROUP) {
    return result('FAILED', {
      providerOrderId: res.providerOrderId,
      error: `GamesDrop answered offer ${group} for a test order (999 asked): check the GamesDrop dashboard`,
    });
  }
  return res;
}

async function checkGamesDrop(base: string, input: CheckOrderInput): Promise<OrderResult> {
  const body = await post(
    base,
    '/api/v1/offers/order-status',
    input.providerOrderId
      ? { orderId: Number(input.providerOrderId) }
      : { transactionId: input.transactionId },
    true,
  );
  const code = errorCode(body);
  // Never created under this transaction id: nothing was bought
  if (code === 'ORDER_NOT_FOUND' || code === 'NOT_FOUND')
    return result('REJECTED', { error: 'GamesDrop has no such order' });
  if (code || !isObject(body)) throw new ProviderError(NAME, errorMessage(body) ?? 'order-status failed');
  return asPlaced(body, fromOrder(body), input.testMode);
}

Object.assign(gamesdrop, {
  async placeOrder({ apiBaseUrl }: ProviderConfig, input: PlaceOrderInput): Promise<OrderResult> {
    // GAMESDROP_TEST_MODE: a real customer order never reaches GamesDrop (fulfilment skips it; this is the backstop)
    if (gamesdropTestMode() && !input.testMode) {
      return result('REJECTED', {
        error: 'GamesDrop is in test mode (GAMESDROP_TEST_MODE): test orders only',
      });
    }
    const offerId = Number(input.testMode ? TEST_OFFER_GROUP : input.sku);
    if (!Number.isInteger(offerId)) return result('REJECTED', { error: 'GamesDrop: bad offer id' });
    // Whatever led here, test mode orders nothing but the test offer
    if (gamesdropTestMode() && String(offerId) !== TEST_OFFER_GROUP) {
      return result('REJECTED', { error: 'GamesDrop test mode orders offer 999 only' });
    }

    // 1. The live price (create-order must send exactly this)
    let quote: Record<string, unknown>;
    try {
      const body = await post(apiBaseUrl, '/api/v1/offers/find-one', { offerId, quantity: 1 }, true);
      if (errorCode(body) || !isObject(body))
        return result('REJECTED', { error: errorMessage(body) ?? 'GamesDrop: offer unavailable' });
      quote = body;
    } catch (err) {
      return result('REJECTED', { error: err instanceof Error ? err.message : 'find-one failed' });
    }
    // The quote must be for the offer asked (a test order: the test offer, its price read here, never hardcoded)
    const quoted = str(quote.offerGroupId, quote.offerId);
    if (quoted !== null && quoted !== String(offerId)) {
      return result('REJECTED', { error: `GamesDrop quoted offer ${quoted} for ${offerId}: not bought` });
    }
    const price = decimal(quote.price, quote.unitPrice);
    const currency = str(quote.currency)?.toUpperCase().slice(0, 10) ?? null;
    if (price === null) return result('REJECTED', { error: 'GamesDrop: the offer has no price' });
    if (bool(quote.inStock) === false || bool(quote.canFulfillQuantity) === false)
      return result('REJECTED', { error: 'GamesDrop: out of stock' });
    if (!input.testMode && priceJumped(price, input.expectedPrice, input.maxIncreasePct)) {
      return result('REJECTED', {
        price,
        currency,
        error: `GamesDrop: price went up to ${price} ${currency ?? ''} (synced ${input.expectedPrice})`,
      });
    }

    // 2. Buy
    const customer: Record<string, string> = {};
    if (!input.testMode) {
      if (input.fields.playerId) customer.gameUserId = input.fields.playerId;
      if (input.fields.serverId) customer.gameServerId = input.fields.serverId;
      if (input.fields.email) customer.email = input.fields.email;
    }
    const productOfferId = int(quote.productOfferId);
    let body: unknown;
    try {
      body = await post(apiBaseUrl, '/api/v1/offers/create-order', {
        offerId,
        price: Number(price),
        transactionId: input.transactionId,
        quantity: 1,
        customer,
        ...(productOfferId !== null && { productOfferId }),
      });
    } catch (err) {
      return writeFailure(err);
    }

    const code = errorCode(body);
    if (code === 'TRANSACTION_DUPLICATE') {
      // Sent before (a retry): read what happened to the first one
      try {
        return await checkGamesDrop(apiBaseUrl, { ...input, providerOrderId: null });
      } catch (err) {
        return writeFailure(err);
      }
    }
    if (code) {
      return result(REFUSED.has(code) ? 'REJECTED' : 'UNKNOWN', {
        error: `GamesDrop: ${errorMessage(body) ?? code}`,
      });
    }
    if (!isObject(body)) return result('UNKNOWN', { error: 'GamesDrop: unreadable answer' });
    return asPlaced(body, fromOrder(body), input.testMode);
  },

  async checkOrder({ apiBaseUrl }: ProviderConfig, input: CheckOrderInput): Promise<OrderResult> {
    return checkGamesDrop(apiBaseUrl, input);
  },

  async verifyPlayer({ apiBaseUrl }: ProviderConfig, input: { sku: string; fields: OrderFields }) {
    // Always the real offer, in test mode too: a check buys nothing, and the test offer calls any text a valid player
    const offerId = Number(input.sku);
    if (!input.fields.playerId) return { valid: false, playerName: null, message: 'Player ID is required' };
    const body = await post(
      apiBaseUrl,
      '/api/v1/offers/check-game-data',
      {
        offerId,
        gameUserId: input.fields.playerId,
        ...(input.fields.serverId && { gameServerId: input.fields.serverId }),
      },
      true,
    );
    if (errorCode(body) || !isObject(body))
      throw new ProviderError(NAME, errorMessage(body) ?? 'check failed');
    const status = str(body.status)?.toUpperCase();
    if (status === 'VALID') {
      const playerName = str(body.gameUserLogin);
      // The ID sent back as the name: nothing was looked up, so it isn't proof the player exists
      if (playerName === input.fields.playerId)
        return { valid: null, playerName: null, message: null, unsupported: true };
      return { valid: true, playerName, message: null };
    }
    // INVALID can also mean the game's check is down, so it isn't a hard no
    return { valid: false, playerName: null, message: str(body.message) };
  },

  async fetchServers({ apiBaseUrl }: ProviderConfig, { sku }: { sku: string }): Promise<ServerOption[]> {
    const body = await post(apiBaseUrl, '/api/v1/offers/servers', { offerId: Number(sku) }, true);
    if (errorCode(body) || !isObject(body))
      throw new ProviderError(NAME, errorMessage(body) ?? 'servers failed');
    // {"Europe": "os_euro", …}
    return Object.entries(body)
      .map(([label, value]) => ({ label, value: str(value) ?? '' }))
      .filter((s) => s.value);
  },
} satisfies OrderAdapter);
