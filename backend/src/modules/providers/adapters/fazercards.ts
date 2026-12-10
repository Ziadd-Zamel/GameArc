import { env } from '../../../config/env';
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
 * FazerCards reseller API v2 (docs: reseller.fazercards.com/en/docs, types: the `fazercards` npm SDK).
 * Header `X-API-Key`. Answers carry `ok: true`, errors `ok: false` + `error` (+ `code`).
 * Top-ups: GET /topups (categories, cursor paging) → GET /topups/offers?category_id (offers + buyer fields)
 * → POST /topups/order {category_id, offer_id, fields}.
 * Gift cards: GET /giftcards → GET /giftcards/cards?category_id → POST /giftcards/order {category_id, card_id, quantity}.
 * Orders: GET /orders/:id → {order: {id, kind, status, cards?, price_usd?, total_usd?, fail_reason?}}.
 * Statuses: created / processing, then completed / failed / refund (refund = not delivered, balance returned).
 * A SKU is "<category_id>|<offer or card id>": every call needs both.
 * There is no sandbox: every order is real, so the adapter never orders in test mode.
 */
const NAME = 'FazerCards';
const PAGE_SIZE = 100;
const MAX_PAGES = 200;
/** Catalog reads are limited to 120 a minute: one call every 600 ms stays under it */
const catalogThrottle = createThrottle(600);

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
  'X-API-Key': env.FAZERCARDS_API_KEY ?? '',
  ...(write && { 'Content-Type': 'application/json' }),
});

const url = (base: string, path: string) => `${base.replace(/\/+$/, '')}${path}`;

/** `ok: false` can come with HTTP 200 too: that's a failure */
function checkOk(body: unknown): Record<string, unknown> {
  if (!isObject(body)) throw new ProviderError(NAME, 'unreadable answer');
  if (body.ok === false)
    throw new ProviderError(NAME, errorMessage(body) ?? str(body.code) ?? 'request failed');
  return body;
}

function get(base: string, path: string, throttle?: () => Promise<void>) {
  return requestJson(NAME, url(base, path), { headers: headers() }, { throttle }).then(checkOk);
}

function splitSku(sku: string): { categoryId: string; itemId: string } | null {
  const at = sku.indexOf('|');
  if (at <= 0 || at === sku.length - 1) return null;
  return { categoryId: sku.slice(0, at), itemId: sku.slice(at + 1) };
}

/** Walks a cursor-paged category list (/topups, /giftcards) */
async function* categories(base: string, path: string) {
  let cursor: string | null = null;
  for (let page = 0; page < MAX_PAGES; page++) {
    const query = new URLSearchParams({ limit: String(PAGE_SIZE) });
    if (cursor) query.set('cursor', cursor);
    const body = await get(base, `${path}?${query}`, catalogThrottle);
    for (const row of pickArray(body, ['items'])) yield row;
    const meta = isObject(body.meta) ? body.meta : {};
    cursor = str(meta.next_cursor);
    if (!cursor || meta.has_more === false) return;
  }
}

type TopupField = { key: string; label: string; type: string; options: unknown };

function topupFields(body: Record<string, unknown>): TopupField[] {
  return pickArray(body.fields, []).flatMap((f) => {
    const key = str(f.key);
    return key ? [{ key, label: str(f.label) ?? key, type: str(f.type) ?? 'text', options: f.options }] : [];
  });
}

export const fazercards: ProviderAdapter = {
  noTestMode: true,
  isConfigured: () => Boolean(env.FAZERCARDS_API_KEY),

  /** GET /balance: {balance: "100.0000", currency: "USD"} */
  async fetchBalance({ apiBaseUrl }: ProviderConfig): Promise<ProviderBalances> {
    const body = await get(apiBaseUrl, '/balance');
    const currency = (str(body.currency) ?? 'USD').toUpperCase().slice(0, 10);
    const available = decimal(body.balance);
    if (available === null) throw new ProviderError(NAME, "the balance answer couldn't be read");
    return { currency, balances: [{ currency, available, reserved: '0', pending: '0' }] };
  },

  async *fetchCatalog({ apiBaseUrl }: ProviderConfig): AsyncGenerator<CatalogBatch> {
    let sampled = false;

    // Top-ups: one offers call per game
    for await (const category of categories(apiBaseUrl, '/topups')) {
      const categoryId = str(category.category_id);
      if (!categoryId) continue;
      let body: Record<string, unknown>;
      try {
        body = await get(
          apiBaseUrl,
          `/topups/offers?category_id=${encodeURIComponent(categoryId)}`,
          catalogThrottle,
        );
      } catch (err) {
        // One game that won't load (e.g. not enabled for this key) shouldn't stop the sync
        if (err instanceof ProviderError && err.status !== undefined && err.status >= 400 && err.status < 500)
          continue;
        throw err;
      }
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
      const image = absoluteUrl(category.imageurl, body.imageurl);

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
    for await (const category of categories(apiBaseUrl, '/giftcards')) {
      const categoryId = str(category.category_id);
      if (!categoryId) continue;
      let body: Record<string, unknown>;
      try {
        body = await get(
          apiBaseUrl,
          `/giftcards/cards?category_id=${encodeURIComponent(categoryId)}`,
          catalogThrottle,
        );
      } catch (err) {
        if (err instanceof ProviderError && err.status !== undefined && err.status >= 400 && err.status < 500)
          continue;
        throw err;
      }
      if (!sampled) {
        logSample(NAME, 'giftCard', { category, offers: pickArray(body.offers, []).slice(0, 2) });
        sampled = true;
      }

      const brand = str(body.name, category.name) ?? categoryId;
      const region = splitProductName(brand);
      const image = absoluteUrl(body.imageurl, category.imageurl);

      const batch: CatalogBatch = { topups: [], giftCards: [] };
      for (const offer of pickArray(body.offers, [])) {
        // A null card_id is a misconfigured offer that can't be ordered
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
          inStock: price !== null && stock !== 0,
          stockQuantity: stock,
        });
      }
      if (batch.giftCards.length) yield batch;
    }
  },
};

// ── Orders ──────────────────────────────────────────────────────────────
// Live offer (price, stock, fields) → POST …/order with Idempotency-Key = our transaction id → GET /orders/:id until final.
// A repeat with the same Idempotency-Key returns the first order instead of buying again (keys are kept 7 days).

function fromOrder(order: Record<string, unknown>): OrderResult {
  const status = str(order.status)?.toLowerCase() ?? '';
  const extra = {
    providerOrderId: str(order.id),
    price: decimal(order.total_usd, order.price_usd_per_unit, order.price_usd, order.chargedUsd),
    currency: 'USD',
  };
  if (status === 'completed') {
    const payload = isObject(order.payload) ? order.payload : {};
    return result('COMPLETED', { ...extra, codes: codesFrom(order.cards, payload.cards) });
  }
  if (status === 'failed' || status === 'refund' || status === 'refunded') {
    return result('FAILED', {
      ...extra,
      error: `FazerCards: ${str(order.fail_reason, order.failReason) ?? status}`,
    });
  }
  // created / processing
  return result('PROCESSING', extra);
}

async function post(base: string, path: string, transactionId: string, body: unknown) {
  return requestJson(NAME, url(base, path), {
    method: 'POST',
    headers: { ...headers(true), 'Idempotency-Key': transactionId },
    body: JSON.stringify(body),
  });
}

/** What an order POST answered: the order, or a refusal (`ok: false` before any order exists) */
function placed(body: unknown): OrderResult {
  if (!isObject(body)) return result('UNKNOWN', { error: 'FazerCards: unreadable answer' });
  if (body.ok === false) {
    const code = str(body.code);
    return result('REJECTED', { error: `FazerCards: ${errorMessage(body) ?? code ?? 'refused'}` });
  }
  const order = isObject(body.order) ? body.order : null;
  if (!order || !str(order.id)) return result('UNKNOWN', { error: 'FazerCards: the answer had no order id' });
  return fromOrder(order);
}

async function placeTopup(base: string, input: PlaceOrderInput, categoryId: string, offerId: string) {
  let live: Record<string, unknown>;
  try {
    live = await get(base, `/topups/offers?category_id=${encodeURIComponent(categoryId)}`);
  } catch (err) {
    return result('REJECTED', { error: err instanceof Error ? err.message : 'offers failed' });
  }
  const offer = pickArray(live.offers, []).find((o) => str(o.offer_id) === offerId);
  if (!offer) return result('REJECTED', { error: 'FazerCards: the offer is gone' });
  const price = decimal(offer.price_usd);
  if (price === null) return result('REJECTED', { error: 'FazerCards: the offer has no price' });
  if (priceJumped(price, input.expectedPrice, input.maxIncreasePct)) {
    return result('REJECTED', {
      price,
      currency: 'USD',
      error: `FazerCards: price went up to ${price} USD (synced ${input.expectedPrice})`,
    });
  }

  const fields: Record<string, string> = {};
  for (const field of topupFields(live)) {
    const source = fieldSource(field.key);
    const value = source ? input.fields[source]?.trim() : undefined;
    if (!value) return result('REJECTED', { error: `FazerCards: ${field.label} is required` });
    fields[field.key] = value;
  }

  try {
    return placed(
      await post(base, '/topups/order', input.transactionId, {
        category_id: categoryId,
        offer_id: offerId,
        fields,
      }),
    );
  } catch (err) {
    return writeFailure(err);
  }
}

async function placeGiftCard(base: string, input: PlaceOrderInput, categoryId: string, cardId: string) {
  let live: Record<string, unknown>;
  try {
    live = await get(base, `/giftcards/cards?category_id=${encodeURIComponent(categoryId)}`);
  } catch (err) {
    return result('REJECTED', { error: err instanceof Error ? err.message : 'cards failed' });
  }
  const card = pickArray(live.offers, []).find((o) => str(o.card_id) === cardId);
  if (!card) return result('REJECTED', { error: 'FazerCards: the card is gone' });
  const price = decimal(card.price_usd);
  if (price === null) return result('REJECTED', { error: 'FazerCards: the card has no price' });
  if (int(card.stock) === 0) return result('REJECTED', { error: 'FazerCards: out of stock' });
  if ((int(card.min_order_quantity) ?? 1) > 1)
    return result('REJECTED', { error: 'FazerCards: the card is sold in bulk only' });
  if (priceJumped(price, input.expectedPrice, input.maxIncreasePct)) {
    return result('REJECTED', {
      price,
      currency: 'USD',
      error: `FazerCards: price went up to ${price} USD (synced ${input.expectedPrice})`,
    });
  }

  try {
    return placed(
      await post(base, '/giftcards/order', input.transactionId, {
        category_id: categoryId,
        card_id: cardId,
        quantity: 1,
      }),
    );
  } catch (err) {
    return writeFailure(err);
  }
}

/** Games that support a player check, by name, for 15 minutes: their category ids differ from the catalog's */
const VALIDATE_CACHE_MS = 15 * 60 * 1000;
let validateGames: { at: number; byName: Map<string, string>; byId: Set<string> } | null = null;

const nameKey = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '');

async function validateCategory(base: string, categoryId: string, gameName: string | null) {
  if (!validateGames || Date.now() - validateGames.at > VALIDATE_CACHE_MS) {
    const body = await get(base, '/topups/validate-id');
    const byName = new Map<string, string>();
    const byId = new Set<string>();
    for (const row of pickArray(body, ['items'])) {
      const id = str(row.category_id);
      const name = str(row.name);
      if (!id) continue;
      byId.add(id);
      if (name) byName.set(nameKey(name), id);
    }
    validateGames = { at: Date.now(), byName, byId };
  }
  if (validateGames.byId.has(categoryId)) return categoryId;
  return gameName ? (validateGames.byName.get(nameKey(gameName)) ?? null) : null;
}

Object.assign(fazercards, {
  async placeOrder({ apiBaseUrl }: ProviderConfig, input: PlaceOrderInput): Promise<OrderResult> {
    // No sandbox: a test order would be a real purchase
    if (input.testMode) return result('REJECTED', { error: 'FazerCards has no test mode' });
    const sku = splitSku(input.sku);
    if (!sku) return result('REJECTED', { error: 'FazerCards: bad SKU' });
    return input.kind === 'topup'
      ? placeTopup(apiBaseUrl, input, sku.categoryId, sku.itemId)
      : placeGiftCard(apiBaseUrl, input, sku.categoryId, sku.itemId);
  },

  async checkOrder({ apiBaseUrl }: ProviderConfig, input: CheckOrderInput): Promise<OrderResult> {
    // Without an order id there's nothing to look up: FazerCards can't search by our transaction id.
    // It stays UNKNOWN for a person to check in the FazerCards hub.
    if (!input.providerOrderId) {
      return result('UNKNOWN', {
        error: 'FazerCards: no order id came back; check the order in the FazerCards hub',
      });
    }
    try {
      const body = await get(apiBaseUrl, `/orders/${encodeURIComponent(input.providerOrderId)}`);
      const order = isObject(body.order) ? body.order : null;
      if (!order) throw new ProviderError(NAME, 'the order answer had no order');
      return fromOrder(order);
    } catch (err) {
      if (err instanceof ProviderError && err.status === 404)
        return result('REJECTED', {
          providerOrderId: input.providerOrderId,
          error: 'FazerCards has no such order',
        });
      throw err;
    }
  },

  async verifyPlayer(
    { apiBaseUrl }: ProviderConfig,
    input: { sku: string; fields: OrderFields; testMode: boolean },
  ) {
    const sku = splitSku(input.sku);
    if (!sku) return { valid: null, playerName: null, message: null };
    if (!input.fields.playerId) return { valid: false, playerName: null, message: 'Player ID is required' };

    const live = await get(apiBaseUrl, `/topups/offers?category_id=${encodeURIComponent(sku.categoryId)}`);
    const categoryId = await validateCategory(apiBaseUrl, sku.categoryId, str(live.name));
    if (!categoryId) return { valid: null, playerName: null, message: null };

    const fields: Record<string, string> = {};
    for (const field of topupFields(live)) {
      const source = fieldSource(field.key);
      const value = source ? input.fields[source]?.trim() : undefined;
      if (value) fields[field.key] = value;
    }
    const body = checkOk(
      await requestJson(
        NAME,
        url(apiBaseUrl, '/topups/validate-id'),
        { method: 'POST', headers: headers(true), body: JSON.stringify({ category_id: categoryId, fields }) },
        { read: true },
      ),
    );
    if (body.valid === true) return { valid: true, playerName: str(body.player_name), message: null };
    if (body.valid === false) return { valid: false, playerName: null, message: errorMessage(body) ?? null };
    return { valid: null, playerName: null, message: null };
  },

  /** A server / zone field of type "select" carries its options */
  async fetchServers({ apiBaseUrl }: ProviderConfig, { sku }: { sku: string }): Promise<ServerOption[]> {
    const parts = splitSku(sku);
    if (!parts) return [];
    const live = await get(apiBaseUrl, `/topups/offers?category_id=${encodeURIComponent(parts.categoryId)}`);
    const field = topupFields(live).find((f) => fieldSource(f.key) === 'serverId' && f.type === 'select');
    return field ? serverOptions(field.options) : [];
  },
} satisfies OrderAdapter);
