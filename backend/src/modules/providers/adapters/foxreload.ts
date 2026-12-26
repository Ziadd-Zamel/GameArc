import { env } from '../../../config/env';
import { codesFrom, priceJumped, result, serverOptions, times, writeFailure } from './orders';
import type {
  CatalogBatch,
  CheckOrderInput,
  GiftCardItem,
  OrderAdapter,
  OrderFields,
  OrderResult,
  PlaceOrderInput,
  ProviderAdapter,
  ProviderBalance,
  ProviderConfig,
  ServerOption,
  TopupItem,
} from './types';
import {
  ProviderError,
  absoluteUrl,
  createThrottle,
  decimal,
  int,
  isObject,
  logSample,
  pickArray,
  regionCodeFor,
  requestJson,
  str,
} from './utils';

/**
 * FoxReload public API (https://public-api.foxreload.com/docs).
 *
 * Categories: section → brand/game → region, e.g. "In-Game Top-Ups › 8 Ball Pool › Global",
 * "Gaming services › Battle.net › Australia". Products hang off any level.
 * The whole tree is too big for one call (CATEGORY_TREE_TOO_LARGE, max depth 3), so it is read one section at a time.
 *
 * deliveryType "direct_topup" → top-up package (game = brand level), "code" → gift card.
 * Other types (eSIM, banking cards, login top-ups) aren't sold here and are skipped.
 */
const NAME = 'FoxReload';
const PAGE_SIZE = 200;
const MAX_PAGES = 2000; // a guard against a cursor that never ends
/** Sections that never hold anything we sell, skipped to save calls */
const SKIP_SLUGS = new Set(['test-orders']);
const SKIP_TAGS = new Set(['esim']);
/**
 * FoxReload allows 5 requests a second per IP (bursts of 20) and 300 a minute per endpoint.
 * 4 a second stays under both; a 429 anyway is waited out by requestJson.
 */
const throttle = createThrottle(250);
const call = (url: string, init: RequestInit, once = false) =>
  requestJson(NAME, url, init, { throttle, once });

type Node = { id: string; name: string; imageUrl: string | null; tags: string[] };
/** Where a category sits: its brand/game (level 1 under the section) and region (level 2) */
type Place = { brand: Node | null; region: string | null };

/** The currency prices come in (and orders are paid in) */
/** FOXRELOAD_TEST_MODE: only "false" buys for real; empty or anything else sends mock orders */
export const foxreloadTestMode = () => env.FOXRELOAD_TEST_MODE !== 'false';

const priceCurrency = (settings: Record<string, unknown>) =>
  settings.currency === 'rub' ? 'rub' : env.FOXRELOAD_DEFAULT_CURRENCY;

function headers(settings: Record<string, unknown>) {
  const language = settings.language === 'ru' ? 'ru' : env.FOXRELOAD_DEFAULT_LANGUAGE;
  const currency = priceCurrency(settings);
  return {
    'X-API-Key': env.FOXRELOAD_API_KEY ?? '',
    'X-Language': language,
    'X-Currency': currency,
  };
}

function toNode(raw: Record<string, unknown>): Node | null {
  const id = str(raw.id);
  const name = str(raw.name);
  const tags = Array.isArray(raw.tags)
    ? raw.tags
        .filter((t): t is string => typeof t === 'string')
        .map((t) => t.slice(0, 40))
        .slice(0, 10)
    : [];
  return id && name ? { id, name, imageUrl: absoluteUrl(raw.imagePath, raw.thumbnailPath), tags } : null;
}

/** A section's subtree, as deep as FoxReload allows for it. */
async function sectionTree(base: string, init: RequestInit, sectionId: string) {
  for (const depth of [3, 2, 1]) {
    try {
      const body = await call(
        `${base}/api/categories/tree?parentId=${encodeURIComponent(sectionId)}&depth=${depth}`,
        init,
      );
      return pickArray(body, ['items']);
    } catch (err) {
      // Too large at this depth: try a shallower one. Any other error is real.
      if (!(err instanceof ProviderError && /too.?large/i.test(err.message)) || depth === 1) throw err;
    }
  }
  return [];
}

/** id → brand/region for every category of one section. */
function indexSection(brands: Record<string, unknown>[]) {
  const places = new Map<string, Place>();
  for (const raw of brands) {
    const brand = toNode(raw);
    if (!brand) continue;
    places.set(brand.id, { brand, region: null });
    for (const regionRaw of pickArray(raw.children, [])) {
      const region = toNode(regionRaw);
      if (!region) continue;
      places.set(region.id, { brand, region: region.name });
      // Anything deeper keeps the region it sits in
      const walk = (nodes: Record<string, unknown>[]) => {
        for (const n of nodes) {
          const id = str(n.id);
          if (id) places.set(id, { brand, region: region.name });
          walk(pickArray(n.children, []));
        }
      };
      walk(pickArray(regionRaw.children, []));
    }
  }
  return places;
}

export const foxreload: ProviderAdapter = {
  /** Its catalog is about 200,000 gift cards: twice a day is plenty and spares its API */
  minSyncIntervalMinutes: 12 * 60,
  hasTags: true,
  topupQuantity: true,
  isConfigured: () => Boolean(env.FOXRELOAD_API_KEY),
  testOnly: () => foxreloadTestMode(),

  /** GET /api/access/me/balances/ → [{currency, available, reserved, pending}], one row per currency */
  async fetchBalance({ apiBaseUrl, settings }: ProviderConfig) {
    const base = apiBaseUrl.replace(/\/+$/, '');
    const body = await call(`${base}/api/access/me/balances/`, { headers: headers(settings) });

    const rows = pickArray(body, ['items']);
    const balances: ProviderBalance[] = [];
    for (const row of rows) {
      const currency = str(row.currency)?.toUpperCase().slice(0, 10);
      const available = decimal(row.available);
      if (!currency || available === null) continue;
      balances.push({
        currency,
        available,
        reserved: decimal(row.reserved) ?? '0',
        pending: decimal(row.pending) ?? '0',
      });
    }
    // Rows we couldn't read: log one (amounts only, no secrets) to show the shape FoxReload sent
    if (rows.length > 0 && balances.length === 0) logSample(NAME, 'balance', rows[0]);

    // A currency never topped up has no row at all: that's a zero balance
    const currency = priceCurrency(settings).toUpperCase();
    if (!balances.some((b) => b.currency === currency)) {
      balances.unshift({ currency, available: '0', reserved: '0', pending: '0' });
    }
    return { currency, balances };
  },

  async *fetchCatalog({ apiBaseUrl, settings }: ProviderConfig): AsyncGenerator<CatalogBatch> {
    const base = apiBaseUrl.replace(/\/+$/, '');
    const init = { headers: headers(settings) };

    const sections = pickArray(await call(`${base}/api/categories/tree`, init), ['items']);
    if (sections.length === 0) throw new ProviderError(NAME, 'the category list is empty');

    let sampled = false;
    for (const raw of sections) {
      const section = toNode(raw);
      const tags = Array.isArray(raw.tags) ? raw.tags : [];
      if (!section || SKIP_SLUGS.has(String(raw.slug)) || tags.some((t) => SKIP_TAGS.has(String(t))))
        continue;

      const places = indexSection(await sectionTree(base, init, section.id));

      let cursor: string | null = null;
      for (let page = 0; page < MAX_PAGES; page++) {
        const url = new URL(`${base}/api/products/`);
        url.searchParams.set('categoryId', section.id);
        url.searchParams.set('includeDescendants', 'true');
        url.searchParams.set('limit', String(PAGE_SIZE));
        if (cursor) url.searchParams.set('cursor', cursor);

        const body = await call(url.toString(), init);
        const products = pickArray(body, ['items']);
        if (!sampled && products[0]) {
          logSample(NAME, 'product', products[0]);
          sampled = true;
        }

        const batch: CatalogBatch = { topups: [], giftCards: [] };
        for (const p of products) {
          const place = places.get(str(p.categoryId) ?? '') ?? { brand: null, region: null };
          const item = toItem(p, section, place);
          if (item?.kind === 'topup') batch.topups.push(item.value);
          if (item?.kind === 'giftCard') batch.giftCards.push(item.value);
        }
        yield batch;

        cursor = isObject(body) ? str(body.nextCursor) : null;
        if (!cursor || products.length === 0) break;
      }
    }
  },
};

function toItem(
  p: Record<string, unknown>,
  section: Node,
  { brand, region }: Place,
): { kind: 'topup'; value: TopupItem } | { kind: 'giftCard'; value: GiftCardItem } | null {
  const sku = str(p.id);
  const productName = str(p.name);
  if (!sku || !productName) return null;

  const attributes = isObject(p.attributes) ? p.attributes : {};
  const price = decimal(p.price);
  const currency = str(p.currency)?.toUpperCase() ?? null;
  const quantity = int(p.quantity);
  const inStock = (quantity ?? 0) > 0 && price !== null;
  const imageUrl = brand?.imageUrl ?? section.imageUrl;

  if (p.deliveryType === 'direct_topup') {
    const fields = Array.isArray(p.requiredNoteFields)
      ? p.requiredNoteFields.filter((f): f is string => typeof f === 'string').map((f) => f.toLowerCase())
      : [];
    const isServer = (f: string) => f.includes('server') || f.includes('zone');
    return {
      kind: 'topup',
      value: {
        sku,
        // The same package often exists per region ("60 UC" Global / Turkey): keep them apart
        name:
          region && !productName.toLowerCase().includes(region.toLowerCase())
            ? `${productName} (${region})`
            : productName,
        gameName: brand?.name ?? section.name,
        gameImageUrl: imageUrl,
        gameTags: brand?.tags ?? [],
        price,
        currency,
        inStock,
        stockQuantity: quantity,
        needsServerId: fields.some(isServer),
        needsPlayerId: fields.some((f) => !isServer(f)),
        // Packages hung straight on the game (no region level) work everywhere
        regionName: region?.slice(0, 100) ?? 'Global',
        regionCode: regionCodeFor(region ?? 'Global'),
      },
    };
  }

  if (p.deliveryType === 'code') {
    const faceValue = decimal(attributes.face_value_amount, attributes.amount);
    const regionCode = str(attributes.region, attributes.country_code)?.toUpperCase() ?? 'GLB';
    return {
      kind: 'giftCard',
      value: {
        sku,
        name: productName,
        imageUrl,
        tags: brand?.tags ?? [],
        platform: (str(attributes.platform) ?? brand?.name ?? section.name).slice(0, 50),
        regionCode: regionCode.slice(0, 30),
        regionName: region?.slice(0, 100) ?? null,
        // 0 means "no face value" (e.g. game keys)
        denomination: faceValue && Number(faceValue) > 0 ? faceValue : null,
        denominationCurrency: str(attributes.face_value_currency, attributes.currency)?.slice(0, 10) ?? null,
        price,
        currency,
        inStock,
        stockQuantity: quantity,
      },
    };
  }

  return null;
}

// ── Orders ──────────────────────────────────────────────────────────────
// GET /api/products/{id} (live price, stock, the note fields an order needs) → POST /api/orders/ {items,
// idempotencyKey, isMock} → POST /api/orders/{id}/pay {} (paid from our balance) → GET /api/orders/{id} until final.
// Test mode sends isMock: true: the order runs as normal but buys nothing and its codes are fake.

/** Which of our checkout fields fills a FoxReload note field ("user_id", "zone_id", "email"…) */
function noteSource(field: string): keyof OrderFields {
  const f = field.toLowerCase();
  if (/server|zone|region/.test(f)) return 'serverId';
  if (/mail/.test(f)) return 'email';
  if (/phone|mobile|msisdn/.test(f)) return 'phone';
  if (/(^|_)id$|uid|player|account/.test(f)) return 'playerId';
  if (/user_?name|login|nick/.test(f)) return 'username';
  return 'playerId';
}

const stringList = (v: unknown) =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];

async function product(base: string, settings: Record<string, unknown>, sku: string) {
  return call(`${base}/api/products/${encodeURIComponent(sku)}`, { headers: headers(settings) });
}

/** order status: completed → delivered; failed / cancelled / refunded → failed; anything else → still going */
function fromFoxOrder(body: unknown): OrderResult {
  if (!isObject(body)) return result('UNKNOWN', { error: 'FoxReload: unreadable answer' });
  const status = str(body.status)?.toLowerCase() ?? '';
  const items = pickArray(body.items, []);
  const extra = {
    providerOrderId: str(body.id),
    price: decimal(body.price),
    currency: str(body.currency)?.toUpperCase().slice(0, 10) ?? null,
  };
  const itemError = items.map((i) => str(i.error)).find(Boolean) ?? null;
  // More than one unit and the answers disagree: maybe only some arrived. A person checks, nothing is bought again
  const units = items.reduce((n, i) => n + (int(i.quantity) ?? 1), 0);
  const someArrived = items.some((i) => /^(completed|delivered)$/i.test(str(i.status) ?? ''));
  const final =
    status === 'completed' || status === 'failed' || status === 'cancelled' || status === 'refunded';
  if (units > 1 && final && (status === 'completed' ? itemError : someArrived)) {
    return result('UNKNOWN', {
      ...extra,
      error: `FoxReload: maybe partly delivered (${status}), check it there`,
    });
  }
  if (status === 'completed') {
    return result('COMPLETED', { ...extra, codes: codesFrom(...items.map((i) => i.externalData)) });
  }
  if (status === 'failed' || status === 'cancelled' || status === 'refunded') {
    return result('FAILED', { ...extra, error: itemError ?? `FoxReload: ${status}` });
  }
  // active = created, not paid yet
  return result('PROCESSING', { ...extra, error: status === 'action_required' ? itemError : null });
}

Object.assign(foxreload, {
  async placeOrder({ apiBaseUrl, settings }: ProviderConfig, input: PlaceOrderInput): Promise<OrderResult> {
    const base = apiBaseUrl.replace(/\/+$/, '');
    const quantity = input.quantity ?? 1;
    const init = { headers: { ...headers(settings), 'Content-Type': 'application/json' } };

    // FOXRELOAD_TEST_MODE: a real customer order never reaches FoxReload (fulfilment skips it; this is the backstop)
    if (foxreloadTestMode() && !input.testMode) {
      return result('REJECTED', {
        error: 'FoxReload is in test mode (FOXRELOAD_TEST_MODE): test orders only',
      });
    }
    const mock = input.testMode || foxreloadTestMode();
    const cancel = (id: string) =>
      call(`${base}/api/orders/${encodeURIComponent(id)}/cancel`, {
        ...init,
        method: 'POST',
        body: '{}',
      }).catch(() => undefined);

    const read = (id: string) => call(`${base}/api/orders/${encodeURIComponent(id)}`, init);
    const statusOf = (body: unknown) => (isObject(body) ? str(body.status)?.toLowerCase() : undefined);
    /**
     * Paying answered "busy": paid or not? The order itself says. Still unpaid: cancelled, and only once FoxReload
     * confirms that may another supplier be tried. Anything unclear stays UNKNOWN
     */
    const settleBusyPay = async (id: string, err: unknown): Promise<OrderResult> => {
      try {
        const now = await read(id);
        if (statusOf(now) !== 'active') return fromFoxOrder(now);
        await cancel(id);
        if (statusOf(await read(id)) === 'cancelled')
          return result('REJECTED', {
            providerOrderId: id,
            error: 'FoxReload: busy, cancelled before paying',
          });
      } catch {
        // Still no clear answer
      }
      return writeFailure(err, id);
    };

    // 1. Live price, stock and note fields
    let p: Record<string, unknown>;
    try {
      const body = await product(base, settings, input.sku);
      if (!isObject(body)) return result('REJECTED', { error: 'FoxReload: product not found' });
      p = body;
    } catch (err) {
      return result('REJECTED', { error: err instanceof Error ? err.message : 'product check failed' });
    }
    const price = decimal(p.price);
    const currency = str(p.currency)?.toUpperCase() ?? priceCurrency(settings).toUpperCase();
    if (price === null) return result('REJECTED', { error: 'FoxReload: the product has no price' });
    if (!input.testMode && (int(p.quantity) ?? 0) < quantity)
      return result('REJECTED', { error: 'FoxReload: out of stock' });
    if (!input.testMode && priceJumped(price, input.expectedPrice, input.maxIncreasePct)) {
      return result('REJECTED', {
        price,
        currency,
        error: `FoxReload: price went up to ${price} ${currency} (synced ${input.expectedPrice})`,
      });
    }

    const note: Record<string, string> = {};
    for (const field of stringList(p.requiredNoteFields)) {
      const value = input.fields[noteSource(field)];
      if (!value) return result('REJECTED', { error: `FoxReload: "${field}" is required for this product` });
      note[field] = value;
    }

    // 2. Create the order (idempotencyKey: sending it again never makes a second one)
    let order: unknown;
    try {
      order = await call(`${base}/api/orders/`, {
        ...init,
        method: 'POST',
        body: JSON.stringify({
          items: [
            {
              itemId: input.sku,
              quantity,
              totalPrice: quantity > 1 ? times(price, quantity) : price,
              ...(Object.keys(note).length > 0 && { note }),
            },
          ],
          idempotencyKey: input.transactionId,
          isMock: mock,
        }),
      });
    } catch (err) {
      return writeFailure(err);
    }
    const orderId = isObject(order) ? str(order.id) : null;
    if (!orderId) return result('UNKNOWN', { error: 'FoxReload: the order answer had no id' });
    // Paid only when FoxReload confirms the kind we asked for: a mock must be a mock before paying (else it would
    // debit our balance), and a real order is never a mock (its fake codes would reach a customer)
    const answeredMock = isObject(order) ? order.isMock : undefined;
    if (mock ? answeredMock !== true : answeredMock === true) {
      await cancel(orderId);
      return result('REJECTED', {
        providerOrderId: orderId,
        error: `FoxReload: asked for a ${mock ? 'mock' : 'real'} order, it did not confirm one: cancelled, not paid`,
      });
    }

    // 3. Pay from our balance. Refused (no balance…): cancel so nothing is left hanging
    try {
      await call(
        `${base}/api/orders/${encodeURIComponent(orderId)}/pay`,
        { ...init, method: 'POST', body: '{}' },
        true,
      );
    } catch (err) {
      const failure =
        err instanceof ProviderError && err.status === 503
          ? await settleBusyPay(orderId, err)
          : writeFailure(err, orderId);
      if (failure.state === 'REJECTED') await cancel(orderId);
      return failure;
    }

    try {
      const latest = fromFoxOrder(await call(`${base}/api/orders/${encodeURIComponent(orderId)}`, init));
      return { ...latest, price: price, currency };
    } catch {
      // Paid; the poller reads the result later
      return result('PROCESSING', { providerOrderId: orderId, price, currency });
    }
  },

  async checkOrder({ apiBaseUrl, settings }: ProviderConfig, input: CheckOrderInput): Promise<OrderResult> {
    // Without FoxReload's id there is nothing to look up: support checks it in the FoxReload dashboard
    if (!input.providerOrderId) return result('UNKNOWN', { error: 'FoxReload: no order id to check' });
    const base = apiBaseUrl.replace(/\/+$/, '');
    const latest = fromFoxOrder(
      await call(`${base}/api/orders/${encodeURIComponent(input.providerOrderId)}`, {
        headers: headers(settings),
      }),
    );
    // The order's price is for all its units; the unit price was kept when it was placed
    return (input.quantity ?? 1) > 1 ? { ...latest, price: null } : latest;
  },

  async fetchServers(
    { apiBaseUrl, settings }: ProviderConfig,
    { sku }: { sku: string },
  ): Promise<ServerOption[]> {
    const p = await product(apiBaseUrl.replace(/\/+$/, ''), settings, sku);
    if (!isObject(p) || !isObject(p.noteFieldOptions)) return [];
    const field = stringList(p.requiredNoteFields).find((f) => noteSource(f) === 'serverId');
    return field ? serverOptions(p.noteFieldOptions[field]) : [];
  },
} satisfies OrderAdapter);
