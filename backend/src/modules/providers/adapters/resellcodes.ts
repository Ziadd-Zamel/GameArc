import { env } from '../../../config/env';
import { logger } from '../../../lib/logger';
import { denominationFrom, splitProductName } from './gamesdrop';
import { codesFrom, priceJumped, result, serverOptions, writeFailure } from './orders';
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
  absoluteUrl,
  createThrottle,
  decimal,
  errorMessage,
  int,
  isObject,
  logSample,
  pickArray,
  requestJson,
  str,
} from './utils';

/**
 * ReSellCodes API v1 (docs: resell.codes/docs). Header `Authorization: Bearer rsc_live_…`.
 * Errors: HTTP status + {error: {type, message}}. Money: strings with 4 decimals, USD.
 * Top-ups: GET /top-ups/categories → GET /top-ups/categories/:id/offers (offers + buyer fields)
 * → POST /top-ups/order {category_id, offer_id, fields}.
 * Gift cards: GET /gift-cards/categories → GET /gift-cards/categories/:id/cards → POST /gift-cards/order
 * {category_id, card_id, quantity}.
 * Orders: the order POST answers the order itself; GET /orders/:number → {number, status, charged_usd, codes, keys,
 * fail_code, status_reason}. Statuses: created / processing, then completed / failed / refund.
 * A SKU is "<category_id>|<offer or card id>": every call needs both.
 *
 * Limits: 30 requests a minute and 5,000 a day per account, so calls are spaced 2.1 s apart and the
 * catalog is synced at most every MIN_SYNC_MINUTES (one sync is one call per game / brand), leaving the
 * day's budget for orders.
 * No sandbox: every order is real, so nothing is ordered in test mode.
 * No idempotency key is documented: an order whose answer was lost can't be safely retried, so it stays
 * UNKNOWN for a person to check in the ReSellCodes dashboard (the usual rule for unclear answers).
 */
const NAME = 'ReSellCodes';
/** A full sync is one call per game and brand (over a thousand): once a day leaves most of the budget for orders */
const MIN_SYNC_MINUTES = 24 * 60;
/** Category lists: the most rows one call may ask for (the API answers 400 above it) */
const LIST_LIMIT = 600;
/** Searches that fill a list longer than LIST_LIMIT (there is no paging) */
const SEARCH_TERMS = [...'abcdefghijklmnopqrstuvwxyz0123456789'];
/** 30 a minute = one call every 2 s; a little more leaves room for order calls during a sync */
const throttle = createThrottle(2100);

/** Buyer field keys we know how to fill from the order form */
const FIELD_SOURCES: Record<string, keyof OrderFields> = {
  player_id: 'playerId',
  playerid: 'playerId',
  user_id: 'playerId',
  userid: 'playerId',
  uid: 'playerId',
  id: 'playerId',
  game_id: 'playerId',
  account_id: 'playerId',
  character_id: 'playerId',
  characterid: 'playerId',
  role_id: 'playerId',
  roleid: 'playerId',
  zone_id: 'serverId',
  zoneid: 'serverId',
  server_id: 'serverId',
  serverid: 'serverId',
  server: 'serverId',
  zone: 'serverId',
  username: 'username',
  login: 'username',
  nickname: 'username',
  email: 'email',
  phone: 'phone',
};
const fieldSource = (key: string) => FIELD_SOURCES[key.trim().toLowerCase()] ?? null;

const headers = (write = false): Record<string, string> => ({
  Authorization: `Bearer ${env.RESELLCODES_API_KEY ?? ''}`,
  ...(write && { 'Content-Type': 'application/json' }),
});

const url = (base: string, path: string) => `${base.replace(/\/+$/, '')}${path}`;

async function get(base: string, path: string): Promise<Record<string, unknown>> {
  const body = await requestJson(NAME, url(base, path), { headers: headers() }, { throttle });
  if (!isObject(body)) throw new ProviderError(NAME, 'unreadable answer');
  return body;
}

function splitSku(sku: string): { categoryId: string; itemId: string } | null {
  const at = sku.indexOf('|');
  if (at <= 0 || at === sku.length - 1) return null;
  return { categoryId: sku.slice(0, at), itemId: sku.slice(at + 1) };
}

/**
 * A category list (/top-ups/categories, /gift-cards/categories): {total, data}. There is no paging (offset, page,
 * skip and start are ignored) and `limit` goes up to 600, so one call gets lists up to that size. A longer list is
 * filled by searching (`q`) one letter or digit at a time, skipping repeats.
 */
async function categories(base: string, path: string) {
  const list = (query: Record<string, string>) =>
    get(base, `${path}?${new URLSearchParams({ limit: String(LIST_LIMIT), ...query })}`);
  const body = await list({});
  const total = int(body.total);
  const byId = new Map<string, Record<string, unknown>>();
  const add = (rows: Record<string, unknown>[]) => {
    for (const row of rows) {
      const id = str(row.category_id);
      if (id && !byId.has(id)) byId.set(id, row);
    }
  };
  add(pickArray(body, ['data', 'items']));
  if (total !== null && byId.size < total) {
    for (const q of SEARCH_TERMS) {
      add(pickArray(await list({ q }), ['data', 'items']));
      if (byId.size >= total) break;
    }
  }
  if (total !== null && byId.size < total) {
    logger.warn(
      { provider: NAME, path, got: byId.size, total },
      'Category list came back short; synced what came',
    );
  }
  return [...byId.values()];
}

type TopupField = { key: string; label: string; type: string; options: unknown };

function topupFields(body: Record<string, unknown>): TopupField[] {
  return pickArray(body.fields, []).flatMap((f) => {
    const key = str(f.key, f.code);
    return key
      ? [{ key, label: str(f.label, f.name) ?? key, type: str(f.type) ?? 'text', options: f.options }]
      : [];
  });
}

/** One game or brand that won't load (not enabled for the account, gone) shouldn't stop the sync */
async function tryGet(base: string, path: string) {
  try {
    return await get(base, path);
  } catch (err) {
    if (
      err instanceof ProviderError &&
      err.status !== undefined &&
      err.status >= 400 &&
      err.status < 500 &&
      err.status !== 429
    )
      return null;
    throw err;
  }
}

const imageOf = (base: string, ...values: unknown[]) => {
  const absolute = absoluteUrl(...values);
  if (absolute) return absolute;
  // Category images come as "/api/media/…" on the API's own host
  const path = str(...values);
  return path?.startsWith('/') ? `${new URL(base).origin}${path}`.slice(0, 500) : null;
};

export const resellcodes: ProviderAdapter = {
  noTestMode: true,
  minSyncIntervalMinutes: MIN_SYNC_MINUTES,
  isConfigured: () => Boolean(env.RESELLCODES_API_KEY),

  /** GET /me: {balance_usd: "150.0000"} */
  async fetchBalance({ apiBaseUrl }: ProviderConfig): Promise<ProviderBalances> {
    const body = await get(apiBaseUrl, '/me');
    const available = decimal(body.balance_usd);
    if (available === null) throw new ProviderError(NAME, "the balance answer couldn't be read");
    return { currency: 'USD', balances: [{ currency: 'USD', available, reserved: '0', pending: '0' }] };
  },

  async *fetchCatalog({ apiBaseUrl }: ProviderConfig): AsyncGenerator<CatalogBatch> {
    let sampled = false;

    // Top-ups: one offers call per game
    for (const category of await categories(apiBaseUrl, '/top-ups/categories')) {
      const categoryId = str(category.category_id);
      if (!categoryId) continue;
      const body = await tryGet(apiBaseUrl, `/top-ups/categories/${encodeURIComponent(categoryId)}/offers`);
      if (!body) continue;
      if (!sampled) {
        logSample(NAME, 'topup', {
          category,
          offers: pickArray(body.offers, []).slice(0, 2),
          fields: body.fields,
        });
        sampled = true;
      }

      const fields = topupFields(body);
      // A field we can't fill from our order form means we can't place the order
      if (fields.some((f) => !fieldSource(f.key))) continue;
      const sources = new Set(fields.map((f) => fieldSource(f.key)));
      const gameName = str(body.name, category.name) ?? categoryId;
      const region = splitProductName(gameName);
      const image = imageOf(apiBaseUrl, category.image, body.image);

      const batch: CatalogBatch = { topups: [], giftCards: [] };
      for (const offer of pickArray(body.offers, [])) {
        const offerId = str(offer.offer_id);
        const sku = offerId && `${categoryId}|${offerId}`;
        if (!sku || sku.length > 120) continue;
        const price = decimal(offer.price_usd);
        batch.topups.push({
          sku,
          name: (str(offer.name) ?? offerId).slice(0, 255),
          gameName: region.base.slice(0, 255),
          gameImageUrl: image,
          gameTags: [],
          price,
          currency: 'USD',
          inStock: price !== null,
          stockQuantity: null,
          needsPlayerId: sources.has('playerId'),
          needsServerId: sources.has('serverId'),
          regionName: region.name.slice(0, 100),
          regionCode: region.code,
        });
      }
      if (batch.topups.length) yield batch;
    }

    // Gift cards: one cards call per brand
    sampled = false;
    for (const category of await categories(apiBaseUrl, '/gift-cards/categories')) {
      const categoryId = str(category.category_id);
      if (!categoryId) continue;
      const body = await tryGet(apiBaseUrl, `/gift-cards/categories/${encodeURIComponent(categoryId)}/cards`);
      if (!body) continue;
      if (!sampled) {
        logSample(NAME, 'giftCard', { category, offers: pickArray(body.offers, []).slice(0, 2) });
        sampled = true;
      }

      const brand = str(body.name, category.name) ?? categoryId;
      const region = splitProductName(brand);
      const image = imageOf(apiBaseUrl, category.image, body.image);

      const batch: CatalogBatch = { topups: [], giftCards: [] };
      for (const offer of pickArray(body.offers, [])) {
        const cardId = str(offer.card_id);
        const sku = cardId && `${categoryId}|${cardId}`;
        if (!sku || sku.length > 120) continue;
        const name = (str(offer.name) ?? cardId).slice(0, 255);
        const price = decimal(offer.price_usd);
        const stock = int(offer.stock);
        const denomination = denominationFrom(name, region.code);
        batch.giftCards.push({
          sku,
          name,
          imageUrl: image,
          platform: region.base.slice(0, 50),
          tags: [],
          regionCode: region.code,
          regionName: region.name.slice(0, 100),
          denomination: denomination.value,
          denominationCurrency: denomination.currency,
          price,
          currency: 'USD',
          // Sold in bulk only (min above 1): we sell one at a time
          inStock: price !== null && stock !== 0 && (int(offer.min_quantity) ?? 1) <= 1,
          stockQuantity: stock,
        });
      }
      if (batch.giftCards.length) yield batch;
    }
  },
};

// ── Orders ──────────────────────────────────────────────────────────────
// Live offer (price, stock, fields) → POST …/order → GET /orders/:number until final.

function fromOrder(order: Record<string, unknown>, quantity = 1): OrderResult {
  const status = str(order.status)?.toLowerCase() ?? '';
  const charged = decimal(order.charged_usd);
  const extra = {
    providerOrderId: str(order.number),
    // What it cost per unit (charged_usd is the whole order)
    price:
      charged === null ? null : (Number(charged) / Math.max(1, int(order.quantity) ?? quantity)).toFixed(4),
    currency: 'USD',
  };
  if (status === 'completed')
    return result('COMPLETED', { ...extra, codes: codesFrom(order.codes, order.keys) });
  if (status === 'failed' || status === 'refund' || status === 'refunded') {
    const why = str(order.status_reason, order.fail_code) ?? status;
    return result('FAILED', { ...extra, error: `ReSellCodes: ${why}` });
  }
  // created / processing
  return result('PROCESSING', extra);
}

/** What an order POST answered: the order, or a refusal before anything was charged */
async function post(base: string, path: string, body: unknown): Promise<OrderResult> {
  let answer: unknown;
  try {
    answer = await requestJson(
      NAME,
      url(base, path),
      { method: 'POST', headers: headers(true), body: JSON.stringify(body) },
      { throttle },
    );
  } catch (err) {
    return writeFailure(err);
  }
  if (!isObject(answer)) return result('UNKNOWN', { error: 'ReSellCodes: unreadable answer' });
  if (isObject(answer.error))
    return result('REJECTED', { error: `ReSellCodes: ${errorMessage(answer) ?? 'refused'}` });
  if (!str(answer.number)) return result('UNKNOWN', { error: 'ReSellCodes: the answer had no order number' });
  return fromOrder(answer);
}

function tooExpensive(price: string, input: PlaceOrderInput) {
  return priceJumped(price, input.expectedPrice, input.maxIncreasePct)
    ? result('REJECTED', {
        price,
        currency: 'USD',
        error: `ReSellCodes: price went up to ${price} USD (synced ${input.expectedPrice})`,
      })
    : null;
}

async function placeTopup(base: string, input: PlaceOrderInput, categoryId: string, offerId: string) {
  let live: Record<string, unknown>;
  try {
    live = await get(base, `/top-ups/categories/${encodeURIComponent(categoryId)}/offers`);
  } catch (err) {
    return result('REJECTED', { error: err instanceof Error ? err.message : 'offers failed' });
  }
  const offer = pickArray(live.offers, []).find((o) => str(o.offer_id) === offerId);
  if (!offer) return result('REJECTED', { error: 'ReSellCodes: the offer is gone' });
  const price = decimal(offer.price_usd);
  if (price === null) return result('REJECTED', { error: 'ReSellCodes: the offer has no price' });
  const jumped = tooExpensive(price, input);
  if (jumped) return jumped;

  const fields: Record<string, string> = {};
  for (const field of topupFields(live)) {
    const source = fieldSource(field.key);
    const value = source ? input.fields[source]?.trim() : undefined;
    if (!value) return result('REJECTED', { error: `ReSellCodes: ${field.label} is required` });
    fields[field.key] = value;
  }
  return post(base, '/top-ups/order', { category_id: categoryId, offer_id: offerId, fields });
}

async function placeGiftCard(base: string, input: PlaceOrderInput, categoryId: string, cardId: string) {
  let live: Record<string, unknown>;
  try {
    live = await get(base, `/gift-cards/categories/${encodeURIComponent(categoryId)}/cards`);
  } catch (err) {
    return result('REJECTED', { error: err instanceof Error ? err.message : 'cards failed' });
  }
  const card = pickArray(live.offers, []).find((o) => str(o.card_id) === cardId);
  if (!card) return result('REJECTED', { error: 'ReSellCodes: the card is gone' });
  const price = decimal(card.price_usd);
  if (price === null) return result('REJECTED', { error: 'ReSellCodes: the card has no price' });
  if (int(card.stock) === 0) return result('REJECTED', { error: 'ReSellCodes: out of stock' });
  if ((int(card.min_quantity) ?? 1) > 1)
    return result('REJECTED', { error: 'ReSellCodes: sold in bulk only' });
  const jumped = tooExpensive(price, input);
  if (jumped) return jumped;
  return post(base, '/gift-cards/order', { category_id: categoryId, card_id: cardId, quantity: 1 });
}

Object.assign(resellcodes, {
  async placeOrder({ apiBaseUrl }: ProviderConfig, input: PlaceOrderInput): Promise<OrderResult> {
    // No sandbox: a test order would be a real purchase
    if (input.testMode) return result('REJECTED', { error: 'ReSellCodes has no test mode' });
    const sku = splitSku(input.sku);
    if (!sku) return result('REJECTED', { error: 'ReSellCodes: bad SKU' });
    return input.kind === 'topup'
      ? placeTopup(apiBaseUrl, input, sku.categoryId, sku.itemId)
      : placeGiftCard(apiBaseUrl, input, sku.categoryId, sku.itemId);
  },

  async checkOrder({ apiBaseUrl }: ProviderConfig, input: CheckOrderInput): Promise<OrderResult> {
    // ReSellCodes can't look an order up by our transaction id: without its number a person checks it
    if (!input.providerOrderId) {
      return result('UNKNOWN', {
        error: 'ReSellCodes: no order number came back; check the order in the ReSellCodes dashboard',
      });
    }
    try {
      return fromOrder(await get(apiBaseUrl, `/orders/${encodeURIComponent(input.providerOrderId)}`));
    } catch (err) {
      if (err instanceof ProviderError && err.status === 404)
        return result('REJECTED', {
          providerOrderId: input.providerOrderId,
          error: 'ReSellCodes has no such order',
        });
      throw err;
    }
  },

  /** A server / zone field of type "select" carries its options */
  async fetchServers({ apiBaseUrl }: ProviderConfig, { sku }: { sku: string }): Promise<ServerOption[]> {
    const parts = splitSku(sku);
    if (!parts) return [];
    const live = await get(apiBaseUrl, `/top-ups/categories/${encodeURIComponent(parts.categoryId)}/offers`);
    const field = topupFields(live).find((f) => fieldSource(f.key) === 'serverId' && f.type === 'select');
    return field ? serverOptions(field.options) : [];
  },
} satisfies OrderAdapter);
