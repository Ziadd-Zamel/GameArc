import { createHash } from 'node:crypto';
import { env, realPurchases } from '../../../config/env';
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
  bool,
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
 * GalaxyLink B2B API (docs: "GalaxyLink API Documentation", base https://api.galaxylink.gg).
 *
 * Auth: POST /auth/token {client_id, timestamp, sign = sha256(api_key + timestamp)} → {token, valid_thru}
 * (2 hours), sent as `X-Access-Token`. Every answer has `code`: 0 is success, anything else an error
 * (-6 invalid / -8 expired token, -9 rate limit, -5 too many tokens this hour).
 *
 * Catalog: GET /products/categories?type=… then GET /products/list?type=…&category=… (both paged, rows ≤ 500).
 * - `topup` → top-ups. The category is the game; its `forms` say which player fields an order needs.
 * - `voucher` → gift cards (a code is delivered). The category is the brand.
 * - `topup-login` → top-ups bought with the buyer's game account login (an operator signs in and tops up).
 *   They are ordered through POST /orders/topup/login with the fields the category's `forms` ask for.
 * Left out: `key` (single-game Steam keys, like GamesDrop's CD keys) and `roblox-login`. Steam Top-Up, eSIM,
 * OpenRouter and Steam Gifts are separate services outside Products List.
 * A login order the operator needs a confirmation code for (client_code_state = 1) waits at GalaxyLink:
 * there is no way yet for the customer to send it, so support sends it from the GalaxyLink panel.
 * Prices are USD strings (the balance is charged in USD). Products have no image: the category's is used.
 */
const NAME = 'GalaxyLink';
const PAGE_SIZE = 500;
const MAX_PAGES = 200;
const CURRENCY = 'USD';
const TYPES = ['topup', 'topup-login', 'voucher'] as const;

/** No published rate limit: keep calls spaced, and wait out a -9 when it comes anyway */
const throttle = createThrottle(300);
const RATE_LIMIT_WAITS_MS = [5_000, 15_000, 30_000];

const TOKEN_ERRORS = new Set([-6, -8]);

let cachedToken: { value: string; renewAt: number } | null = null;

class GalaxyLinkError extends ProviderError {
  constructor(
    readonly code: number,
    message: string,
  ) {
    super(NAME, message);
  }
}

/** `{code, message}`: 0 is success */
function checkCode(body: unknown): Record<string, unknown> {
  if (!isObject(body)) throw new ProviderError(NAME, 'unexpected answer');
  const code = typeof body.code === 'number' ? body.code : Number(body.code ?? 0);
  if (code !== 0) {
    const message = str(body.message);
    throw new GalaxyLinkError(code, message ? `${message} (code ${code})` : `error code ${code}`);
  }
  return body;
}

async function getToken(base: string): Promise<string> {
  if (cachedToken && cachedToken.renewAt > Date.now()) return cachedToken.value;

  const clientId = Number(env.GALAXYLINK_CLIENT_ID);
  if (!Number.isInteger(clientId)) throw new ProviderError(NAME, 'GALAXYLINK_CLIENT_ID must be a number');
  const timestamp = Math.floor(Date.now() / 1000);
  const sign = createHash('sha256')
    .update(`${env.GALAXYLINK_API_KEY ?? ''}${timestamp}`)
    .digest('hex');

  const body = checkCode(
    await requestJson(
      NAME,
      `${base}/auth/token`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ client_id: clientId, timestamp, sign }),
      },
      { throttle },
    ),
  );
  const token = str(body.token);
  if (!token) throw new ProviderError(NAME, 'the auth answer had no token');

  // Renew 5 minutes before valid_thru (2 hours by the docs)
  const validThru = Date.parse(str(body.valid_thru) ?? '');
  const expiresAt = Number.isFinite(validThru) ? validThru : Date.now() + 2 * 60 * 60 * 1000;
  cachedToken = { value: token, renewAt: expiresAt - 5 * 60 * 1000 };
  return token;
}

/** An authorized GET. A rejected token is renewed once; a rate limit is waited out. */
function get(base: string, path: string, params: Record<string, string | number> = {}) {
  return call(base, path, { params });
}

/**
 * An authorized call. A rejected token is renewed once and a rate limit is waited out: both are refused before
 * anything happens, so even an order can be sent again. A lost connection on a write is never retried.
 */
async function call(
  base: string,
  path: string,
  { params = {}, body, read }: { params?: Record<string, string | number>; body?: unknown; read?: boolean },
) {
  const url = new URL(`${base}${path}`);
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, String(value));
  const init = (token: string): RequestInit =>
    body === undefined
      ? { headers: { 'X-Access-Token': token } }
      : {
          method: 'POST',
          headers: { 'X-Access-Token': token, 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        };

  let renewed = false;
  for (let attempt = 0; ; attempt++) {
    const token = await getToken(base);
    try {
      return checkCode(await requestJson(NAME, url.toString(), init(token), { throttle, read }));
    } catch (err) {
      if (!(err instanceof GalaxyLinkError)) throw err;
      if (TOKEN_ERRORS.has(err.code) && !renewed) {
        cachedToken = null;
        renewed = true;
        continue;
      }
      const wait = RATE_LIMIT_WAITS_MS[attempt];
      if (err.code === -9 && wait !== undefined) {
        await new Promise((resolve) => setTimeout(resolve, wait));
        continue;
      }
      throw err;
    }
  }
}

/** Walks a paged list (`page`, `pages`), one page at a time */
async function* pages(base: string, path: string, params: Record<string, string>, key: string) {
  for (let page = 1; page <= MAX_PAGES; page++) {
    const body = await get(base, path, { ...params, rows: PAGE_SIZE, page });
    yield { body, rows: pickArray(body[key], []) };
    const total = int(body.pages);
    if (total === null ? pickArray(body[key], []).length < PAGE_SIZE : page >= total) break;
  }
}

type Category = { code: string; name: string; imageUrl: string | null };

async function listCategories(base: string, type: string): Promise<Category[]> {
  const out: Category[] = [];
  for await (const { rows } of pages(base, '/products/categories', { type }, 'categories')) {
    for (const r of rows) {
      const code = str(r.code);
      const name = str(r.name);
      if (code && name) out.push({ code, name, imageUrl: imageUrl(r.image) });
    }
  }
  return out;
}

/** Images may come as "/uploads/…" (relative to the API host) */
function imageUrl(value: unknown): string | null {
  const url = str(value);
  if (!url) return null;
  return url.startsWith('/') ? `https://api.galaxylink.gg${url}` : absoluteUrl(url);
}

const regionNames = new Intl.DisplayNames(['en'], { type: 'region' });

/**
 * "Mobile Legends (Russia)" → Mobile Legends, RU · "Honor of Kings Voucher (Global)" → GLB.
 * A bracket that isn't a region ("(RU+CIS)", "(Login)") stays in the name; no region means Global.
 */
export function splitCategoryName(name: string): { base: string; code: string; regionName: string } {
  const match = /^(.*\S)\s*\(([^()]+)\)\s*$/.exec(name);
  if (match?.[1] && match[2]) {
    const inner = match[2].trim();
    let code = regionCodeFor(inner);
    if (!code && /^[A-Z]{2}$/.test(inner)) {
      try {
        if (regionNames.of(inner) !== inner) code = inner;
      } catch {
        // Not a country code
      }
    }
    if (code) {
      const regionName = /^[A-Z]{2}$/.test(inner) ? (regionNames.of(inner) ?? inner) : inner;
      return { base: match[1], code, regionName };
    }
  }
  return { base: name, code: 'GLB', regionName: 'Global' };
}

export const galaxylink: ProviderAdapter = {
  noTestMode: true,
  topupQuantity: true,
  testOnly: () => !realPurchases, // with noTestMode: no order of any kind outside Production
  isConfigured: () => Boolean(env.GALAXYLINK_CLIENT_ID && env.GALAXYLINK_API_KEY),

  /** GET /client/balance → {balance: {balance, currency}} */
  async fetchBalance({ apiBaseUrl }: ProviderConfig): Promise<ProviderBalances> {
    const body = await get(apiBaseUrl.replace(/\/+$/, ''), '/client/balance');
    const row = isObject(body.balance) ? body.balance : {};
    const currency = (str(row.currency) ?? CURRENCY).toUpperCase().slice(0, 10);
    const available = decimal(row.balance);
    if (available === null) {
      logSample(NAME, 'balance', row);
      throw new ProviderError(NAME, "the balance answer couldn't be read");
    }
    return { currency, balances: [{ currency, available, reserved: '0', pending: '0' }] };
  },

  async *fetchCatalog({ apiBaseUrl }: ProviderConfig): AsyncGenerator<CatalogBatch> {
    const base = apiBaseUrl.replace(/\/+$/, '');
    let sampled = false;

    for (const type of TYPES) {
      for (const category of await listCategories(base, type)) {
        const split = splitCategoryName(category.name);

        for await (const { body, rows } of pages(
          base,
          '/products/list',
          { type, category: category.code },
          'products',
        )) {
          if (!sampled && rows[0]) {
            logSample(NAME, type, rows[0]);
            sampled = true;
          }
          // Order fields are set per category: ["user_id", "server_id"], or for logins ["login", "password", …]
          const forms = Array.isArray(body.forms) ? body.forms.map(String) : [];

          const batch: CatalogBatch = { topups: [], giftCards: [] };
          for (const p of rows) {
            const sku = str(p.code);
            const name = str(p.name);
            if (!sku || !name) continue;
            const price = decimal(p.price);
            const stockQuantity = int(p.stock_quantity);
            const inStock = price !== null && int(p.in_stock) === 1;

            if (type !== 'voucher') {
              batch.topups.push({
                sku,
                name: name.slice(0, 255),
                gameName: split.base,
                gameImageUrl: category.imageUrl,
                gameTags: [],
                price,
                currency: CURRENCY,
                inStock,
                stockQuantity,
                needsPlayerId: forms.includes('user_id') || forms.includes('login'),
                needsServerId: forms.includes('server_id'),
                regionName: split.regionName,
                regionCode: split.code,
              });
            } else {
              batch.giftCards.push({
                sku,
                name: name.slice(0, 255),
                imageUrl: category.imageUrl,
                platform: split.base.slice(0, 50),
                tags: [],
                regionCode: split.code,
                regionName: split.regionName,
                denomination: null,
                denominationCurrency: null,
                price,
                currency: CURRENCY,
                inStock,
                stockQuantity,
              });
            }
          }
          yield batch;
        }
      }
    }
  },
};

// ── Orders ──────────────────────────────────────────────────────────────
// POST /products/batch {codes} (live price, stock, category) → POST /orders/topup | /orders/voucher
// {product_code, quantity, partner_order_id, user_id?, server_id?} → GET /orders/info until final.
// Login top-ups: POST /orders/topup/login {…, login?, password?, user_id?, server_id?}, read with type=topup-login.
// GalaxyLink has no test mode, so test-mode orders never reach it.

/** Codes that mean the order was refused before anything was charged */
const ORDER_REFUSED = new Set([-20, -21, -23, -24, -41, -50, -51]);
const ORDER_EXISTS = -22;
const ORDER_NOT_FOUND = -44;
const VALIDATION_NOT_SET = -71;

type LiveProduct = {
  price: string | null;
  inStock: boolean;
  category: string | null;
  /** `topup-login` products are ordered with the buyer's account login */
  login: boolean;
  forms: string[];
};

async function liveProduct(base: string, sku: string): Promise<LiveProduct | null> {
  const body = await call(base, '/products/batch', { body: { codes: [sku] }, read: true });
  const row = pickArray(body, ['products', 'items', 'list']).find((p) => str(p.code) === sku);
  if (!row) return null;
  const category = isObject(row.category) ? str(row.category.code) : str(row.category, row.category_code);
  const forms =
    isObject(row.category) && Array.isArray(row.category.forms) ? row.category.forms.map(String) : [];
  return {
    price: decimal(row.price),
    inStock: int(row.in_stock) === 1 || row.in_stock === true,
    category,
    login: str(row.type) === 'topup-login',
    forms,
  };
}

const orderType = (kind: 'topup' | 'giftCard') => (kind === 'topup' ? 'topup' : 'voucher');

/** order.status: pending / processing → still going; completed / partial → delivered; refunded → failed */
function fromInfo(body: Record<string, unknown>, quantity: number): OrderResult {
  const order = isObject(body.order) ? body.order : body;
  const status = str(order.status)?.toLowerCase() ?? '';
  const amount = isObject(order.amount) ? order.amount : {};
  const extra = {
    providerOrderId: str(order.order_id, order.id),
    // order.price may be for all units
    price: quantity > 1 ? decimal(amount.unit) : decimal(amount.unit, order.price),
    currency: str(amount.currency)?.toUpperCase().slice(0, 10) ?? CURRENCY,
  };
  // A double only partly delivered: one of the two arrived. The other is never bought again by itself
  if (status === 'partial' && quantity > 1) {
    return result('COMPLETED', {
      ...extra,
      delivered: 1,
      error: `GalaxyLink delivered 1 of ${quantity}: check it there, then retry the rest or refund it`,
    });
  }
  if (status === 'completed' || status === 'partial') {
    const items = [...pickArray(order.voucher_items, []), ...pickArray(body.voucher_items, [])];
    return result('COMPLETED', { ...extra, codes: codesFrom(...items.map((i) => i.code ?? i.pin)) });
  }
  if (status === 'refunded' || status === 'failed' || status === 'cancelled' || status === 'canceled') {
    return result('FAILED', { ...extra, error: str(order.message, order.reason) ?? `GalaxyLink: ${status}` });
  }
  return result('PROCESSING', extra);
}

const notFound = (err: unknown) => err instanceof GalaxyLinkError && err.code === ORDER_NOT_FOUND;

/** Login top-ups are kept apart (type topup-login): a top-up not found as one is looked up as the other */
async function infoByPartnerId(
  base: string,
  kind: 'topup' | 'giftCard',
  transactionId: string,
  quantity: number,
  login?: boolean,
) {
  const types =
    kind === 'giftCard'
      ? ['voucher']
      : login === undefined
        ? ['topup', 'topup-login']
        : [login ? 'topup-login' : 'topup'];
  for (const type of types) {
    try {
      return fromInfo(
        await call(base, '/orders/info', { params: { type, partner_order_id: transactionId } }),
        quantity,
      );
    } catch (err) {
      if (!notFound(err)) throw err;
    }
  }
  // Never created under our id: nothing was bought
  return result('REJECTED', { error: 'GalaxyLink has no such order' });
}

/**
 * The body of a login top-up, from the fields its category asks for. The login is the account email (or, when
 * the product asks for a username instead, that). Missing fields refuse the order before anything is bought.
 */
function loginOrderFields(forms: string[], fields: OrderFields): Record<string, string> | string {
  const out: Record<string, string> = {};
  const login = fields.email ?? fields.username;
  if (forms.includes('login')) {
    if (!login) return 'the account login (email) is required';
    out.login = login;
  }
  if (forms.includes('password')) {
    if (!fields.password) return 'the account password is required';
    out.password = fields.password;
  }
  if (forms.includes('user_id')) {
    if (!fields.playerId) return 'the player ID is required';
    out.user_id = fields.playerId;
  }
  if (forms.includes('server_id') && fields.serverId) out.server_id = fields.serverId;
  // Forms not listed (an older answer): send what we have; GalaxyLink needs a user_id or a login at least
  if (forms.length === 0) {
    if (fields.playerId) out.user_id = fields.playerId;
    if (login) out.login = login;
    if (fields.password) out.password = fields.password;
    if (fields.serverId) out.server_id = fields.serverId;
  }
  if (!out.user_id && !out.login) return 'a player ID or account login is required';
  return out;
}

Object.assign(galaxylink, {
  async placeOrder({ apiBaseUrl }: ProviderConfig, input: PlaceOrderInput): Promise<OrderResult> {
    if (input.testMode) return result('REJECTED', { error: 'GalaxyLink has no test mode' });
    const base = apiBaseUrl.replace(/\/+$/, '');

    let live: LiveProduct | null;
    try {
      live = await liveProduct(base, input.sku);
    } catch (err) {
      return result('REJECTED', { error: err instanceof Error ? err.message : 'price check failed' });
    }
    if (!live || live.price === null) return result('REJECTED', { error: 'GalaxyLink: product not found' });
    if (!live.inStock) return result('REJECTED', { error: 'GalaxyLink: out of stock' });
    if (priceJumped(live.price, input.expectedPrice, input.maxIncreasePct)) {
      return result('REJECTED', {
        price: live.price,
        currency: CURRENCY,
        error: `GalaxyLink: price went up to ${live.price} USD (synced ${input.expectedPrice})`,
      });
    }

    const quantity = input.quantity ?? 1;
    const body: Record<string, unknown> = {
      product_code: input.sku,
      quantity,
      partner_order_id: input.transactionId,
    };
    if (input.kind === 'topup' && live.login) {
      const fields = loginOrderFields(live.forms, input.fields);
      if (typeof fields === 'string') return result('REJECTED', { error: `GalaxyLink: ${fields}` });
      Object.assign(body, fields);
    } else if (input.kind === 'topup') {
      if (!input.fields.playerId) return result('REJECTED', { error: 'GalaxyLink: player ID is required' });
      body.user_id = input.fields.playerId;
      if (input.fields.serverId) body.server_id = input.fields.serverId;
    }

    try {
      const path = live.login ? '/orders/topup/login' : `/orders/${orderType(input.kind)}`;
      const answer = await call(base, path, { body });
      const created = fromInfo({ order: { ...answer, status: str(answer.status) ?? 'pending' } }, quantity);
      // Vouchers may come back with their codes right away
      return created.state === 'PROCESSING' ? { ...created, price: created.price ?? live.price } : created;
    } catch (err) {
      if (err instanceof GalaxyLinkError) {
        if (err.code === ORDER_EXISTS) {
          // Sent before (a retry): read what happened to the first one
          try {
            const first = await infoByPartnerId(base, input.kind, input.transactionId, quantity, live.login);
            // It just said this order exists: "not found" now only means it isn't listed yet
            return first.state === 'REJECTED' ? { ...first, state: 'UNKNOWN' } : first;
          } catch (inner) {
            return writeFailure(inner);
          }
        }
        if (ORDER_REFUSED.has(err.code)) return result('REJECTED', { error: err.message });
        return result('UNKNOWN', { error: err.message });
      }
      return writeFailure(err);
    }
  },

  async checkOrder({ apiBaseUrl }: ProviderConfig, input: CheckOrderInput): Promise<OrderResult> {
    return infoByPartnerId(
      apiBaseUrl.replace(/\/+$/, ''),
      input.kind,
      input.transactionId,
      input.quantity ?? 1,
    );
  },

  async verifyPlayer({ apiBaseUrl }: ProviderConfig, input: { sku: string; fields: OrderFields }) {
    const base = apiBaseUrl.replace(/\/+$/, '');
    if (!input.fields.playerId) return { valid: false, playerName: null, message: 'Player ID is required' };
    const live = await liveProduct(base, input.sku);
    // Login top-ups are checked by the operator who signs in
    if (live?.login) return { valid: null, playerName: null, message: null, unsupported: true };
    if (!live?.category) return { valid: null, playerName: null, message: null };
    if (live.forms.includes('server_id') && !input.fields.serverId)
      return { valid: null, playerName: null, message: null, unsupported: true };
    try {
      const body = await call(base, '/games/validate', {
        body: {
          category: live.category,
          user_fields: {
            user_id: input.fields.playerId,
            ...(input.fields.serverId && { server_id: input.fields.serverId }),
          },
        },
        read: true,
      });
      const res = isObject(body.result) ? body.result : body;
      const data = isObject(res.data) ? res.data : {};
      const valid = bool(res.validated);
      return {
        valid,
        playerName: valid ? str(data.username, data.nickname, data.name) : null,
        message: str(res.message),
      };
    } catch (err) {
      // This game has no player check at GalaxyLink
      if (err instanceof GalaxyLinkError && err.code === VALIDATION_NOT_SET)
        return { valid: null, playerName: null, message: null, unsupported: true };
      throw err;
    }
  },

  async fetchServers({ apiBaseUrl }: ProviderConfig, { sku }: { sku: string }): Promise<ServerOption[]> {
    const base = apiBaseUrl.replace(/\/+$/, '');
    const live = await liveProduct(base, sku);
    if (!live?.category) return [];
    const body = await call(base, '/games/servers', { body: { category: live.category }, read: true });
    return serverOptions(body.servers ?? body.result ?? body.data);
  },
} satisfies OrderAdapter);
