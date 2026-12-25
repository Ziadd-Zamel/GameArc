import { Prisma } from '@prisma/client';
import { z } from 'zod';
import { env, publicUrl, realPurchases } from '../../../config/env';
import { g2bulkComparisonRegion } from '../../catalog/catalog.match';
import type { CheckOrderInput, OrderFields, OrderResult, ProviderAdapter, TopupItem } from './types';
import { ProviderError } from './utils';

const origin = 'https://api.g2bulk.com';
const id = z.number().int().positive().safe();
const money = z.number().finite().nonnegative();
const success = z.object({ success: z.literal(true) });
const account = success.extend({ balance: money });
const gameServers = z.union([
  z.object({ code: z.literal('200'), servers: z.record(z.string(), z.string()) }),
  z.object({ detail: z.object({ code: z.literal('403') }) }),
]);
const wuwaServerNames: Record<string, string> = {
  os_asia: 'Asia',
  os_cht: 'Taiwan, Hong Kong and Macau',
  os_euro: 'Europe',
  os_sea: 'Southeast Asia',
  os_usa: 'America',
};
/** Region codes some games use as server names, said in full for the buyer */
const serverNames: Record<string, string> = {
  TW_HK_MO: 'Taiwan, Hong Kong and Macau',
  SEA: 'Southeast Asia',
};
const games = success.extend({
  games: z.array(
    z.object({ code: z.string().min(1), name: z.string().min(1), image_url: z.string().nullish() }),
  ),
});
const catalogue = success.extend({
  game: z.object({ code: z.string() }),
  catalogues: z.array(z.object({ id, name: z.string().min(1), amount: money })).nullable(),
});
const fields = z.object({
  code: z.literal('200'),
  info: z.object({
    fields: z.array(z.enum(['userid', 'serverid', 'charname'])),
    notes: z.string().max(2000).nullish(),
  }),
});
/** A login top-up: what its charname carries, and the servers it lists (if any) */
type Login = { charname: 'server' | 'player' | null; servers: string[] };

/**
 * Login top-ups reuse the same three fields with other meanings, told only in the game's notes. userid is the
 * account email and serverid its password; charname is either the role ID ("charname = roleid/uid", Silver
 * Palace) or the server ("charname = server [Asia, Europe, Americas]", Arknights: Endfield). The notes are
 * worded either way round ("Email in userid and Password in serverid", Neverness to Everness).
 */
function loginOf(requirements: z.infer<typeof fields>): Login | null {
  const notes = requirements.info.notes ?? '';
  const email = /userid\s*=\s*e-?mail|e-?mail\s+in\s+userid/i.test(notes);
  const password = /serverid\s*=\s*password|password\s+in\s+serverid/i.test(notes);
  if (!email || !password) return null;
  const charname = /charname\s*=\s*([^[,.]*)(?:\[([^\]]{1,200})\])?/i.exec(notes);
  return {
    charname: charname ? (/server/i.test(charname[1] ?? '') ? 'server' : 'player') : null,
    servers: (charname?.[2] ?? '')
      .split(',')
      .map((v) => v.trim())
      .filter(Boolean),
  };
}

/** What G2Bulk's userid / serverid / charname carry for this game */
function playerFields(login: Login | null, player: OrderFields) {
  if (!login) return { userid: player.playerId, serverid: player.serverId, charname: player.username };
  const charname =
    login.charname === 'server' ? player.serverId : login.charname === 'player' ? player.playerId : undefined;
  return { userid: player.email, serverid: player.password, charname };
}
/** Pictures are shown in the dashboard straight from G2Bulk's CDN, so only that host is accepted */
const imageOf = (url: string | null | undefined) =>
  url?.startsWith('https://cdn.g2bulk.com/') && url.length <= 500 ? url : null;

const products = success.extend({
  products: z.array(
    z.object({
      id,
      title: z.string().min(1),
      category_title: z.string(),
      face_value: money.nullable(),
      image_url: z.string().nullish(),
      unit_price: money,
      stock: z.number().int().min(-1).max(2147483647),
    }),
  ),
});

async function read<T>(
  path: string,
  schema: z.ZodType<T>,
  body?: object,
  authenticated = false,
  /** An error status whose body is still an answer */
  answerStatus?: number,
  purchaseKey?: string,
): Promise<T> {
  const headers = new Headers({ Accept: 'application/json' });
  if (authenticated) {
    if (!env.G2BULK_API_KEY) throw new ProviderError('G2Bulk', 'API key is missing');
    headers.set('X-API-Key', env.G2BULK_API_KEY);
  }
  if (body) headers.set('Content-Type', 'application/json');
  if (purchaseKey) headers.set('X-Idempotency-Key', purchaseKey);
  const attempts = purchaseKey ? 1 : 3;
  for (let attempt = 0; attempt < attempts; attempt++) {
    let response: Response;
    try {
      response = await fetch(new URL(path, origin), {
        headers,
        method: body ? 'POST' : 'GET',
        body: body ? JSON.stringify(body) : undefined,
        redirect: 'error',
        signal: AbortSignal.timeout(10_000),
      });
    } catch {
      if (attempt + 1 === attempts) throw new ProviderError('G2Bulk', 'Request failed or timed out');
      await new Promise((resolve) => setTimeout(resolve, 250 * 2 ** attempt));
      continue;
    }
    if (!response.ok && response.status !== answerStatus) {
      const retryAfter = response.headers.get('Retry-After');
      const delay =
        retryAfter === null
          ? 250 * 2 ** attempt
          : /^\d+$/.test(retryAfter)
            ? Number(retryAfter) * 1000
            : Math.max(0, Date.parse(retryAfter) - Date.now());
      await response.body?.cancel().catch(() => undefined);
      if ((response.status === 429 || response.status >= 500) && attempt + 1 < attempts && delay <= 5000) {
        await new Promise((resolve) => setTimeout(resolve, delay));
        continue;
      }
      throw new ProviderError('G2Bulk', `HTTP ${response.status}`, response.status);
    }
    const result = schema.safeParse(await response.json().catch(() => undefined));
    if (!result.success) {
      const shape = result.error.issues
        .map((issue) => issue.path.join('.'))
        .slice(0, 4)
        .join(', ');
      throw new ProviderError(
        'G2Bulk',
        `Unexpected API response at ${path}${shape ? ` (${shape})` : ''}`,
        response.status,
      );
    }
    return result.data;
  }
  throw new ProviderError('G2Bulk', 'Retry limit reached');
}

function gameFromSku(sku: string): string {
  const match = /^([^:]+):[1-9]\d*$/.exec(sku);
  if (!match) throw new ProviderError('G2Bulk', 'Invalid top-up SKU');
  const game = decodeURIComponent(match[1]!);
  if (!/^[a-z0-9_-]+$/i.test(game)) throw new ProviderError('G2Bulk', 'Invalid game code');
  return game;
}

type QuoteInput = Parameters<NonNullable<ProviderAdapter['quoteOrder']>>[0];
const giftDetail = success.extend({
  product: z.object({ id, unit_price: money, stock: z.number().int().min(-1) }),
});
const orderId = z.union([id.transform(String), z.string().regex(/^(?:TOP|ORD)[a-z0-9]+$/i)]);
const delivery = success.extend({
  order_id: orderId,
  product_id: id.optional(),
  status: z.string(),
  delivery_items: z.array(z.string().trim().min(1)).nullish(),
});
const topupOrder = z.object({
  order_id: orderId,
  status: z.string(),
  price: money.optional(),
  is_refunded: z.boolean().optional(),
});

function result(
  state: OrderResult['state'],
  reference: string | null,
  price: string | null = null,
  codes: string[] = [],
): OrderResult {
  return {
    state,
    providerOrderId: reference,
    price,
    codes,
    currency: 'USD',
    error:
      state === 'UNKNOWN'
        ? 'G2Bulk purchase outcome needs reconciliation'
        : state === 'FAILED'
          ? 'G2Bulk refunded the order'
          : null,
  };
}

async function quote(input: QuoteInput, quantity: number) {
  const { kind, sku, fields: player } = input;
  let price: number;
  let name: string | undefined;
  let game: string | undefined;
  let login: Login | null = null;
  if (kind === 'giftCard') {
    if (!/^[1-9]\d*$/.test(sku)) throw new ProviderError('G2Bulk', 'Invalid gift card SKU');
    const { product } = await read(`/v1/products/${sku}`, giftDetail);
    if (String(product.id) !== sku || (product.stock !== -1 && product.stock < quantity)) {
      throw new ProviderError('G2Bulk', 'Voucher is unavailable');
    }
    price = product.unit_price;
  } else {
    game = gameFromSku(sku);
    const [response, requirements, servers] = await Promise.all([
      read(`/v1/games/${encodeURIComponent(game)}/catalogue`, catalogue),
      read('/v1/games/fields', fields, { game }),
      game === 'wuwa' ? read('/v1/games/servers', gameServers, { game }, false, 403) : null,
    ]);
    const matches = response.catalogues?.filter((item) => String(item.id) === sku.split(':')[1]) ?? [];
    const denomination = matches.length === 1 ? matches[0] : undefined;
    if (
      response.game.code !== game ||
      !denomination ||
      response.catalogues?.filter((item) => item.name === denomination.name).length !== 1
    ) {
      throw new ProviderError('G2Bulk', 'Top-up denomination is unavailable or ambiguous');
    }
    login = loginOf(requirements);
    const sent = playerFields(login, player);
    if (
      login?.charname === 'server' &&
      login.servers.length > 0 &&
      !login.servers.includes(player.serverId ?? '')
    ) {
      throw new ProviderError('G2Bulk', 'Select a supported server');
    }
    if (
      !sent.userid ||
      (requirements.info.fields.includes('serverid') && !sent.serverid) ||
      (requirements.info.fields.includes('charname') && !sent.charname)
    ) {
      throw new ProviderError('G2Bulk', 'Required checkout fields are missing');
    }
    if (
      servers &&
      (!('servers' in servers) || !player.serverId || !Object.hasOwn(servers.servers, player.serverId))
    ) {
      throw new ProviderError('G2Bulk', 'Select a supported Wuthering Waves server');
    }
    name = denomination.name;
    price = denomination.amount;
  }
  const ceiling = new Prisma.Decimal(input.expectedPrice ?? 0).mul(
    new Prisma.Decimal(input.maxIncreasePct).div(100).plus(1),
  );
  if (price <= 0 || new Prisma.Decimal(price).gt(ceiling))
    throw new ProviderError('G2Bulk', 'Wholesale price exceeds the configured limit');
  return { price: String(price), name, game, login };
}

function topupResult(order: z.infer<typeof topupOrder>, reference = order.order_id): OrderResult {
  const price = order.price === undefined ? null : String(order.price);
  if (order.status === 'COMPLETED') return result('COMPLETED', reference, price);
  if (order.status === 'PENDING' || order.status === 'PROCESSING')
    return result('PROCESSING', reference, price);
  // G2Bulk documents FAILED top-ups as refunded to the wallet. An explicit is_refunded: false is not trusted.
  if (order.status === 'FAILED' && order.is_refunded !== false) return result('FAILED', reference, price);
  return result('UNKNOWN', reference, price);
}

async function findReference(input: CheckOrderInput) {
  const search = encodeURIComponent(input.transactionId);
  if (input.kind === 'giftCard') {
    const schema = success.extend({
      orders: z.array(
        z.object({ id: orderId, description: z.string().nullish(), product_id: id, quantity: id }),
      ),
    });
    const { orders } = await read(`/v1/orders?source=api&search=${search}`, schema, undefined, true);
    const matches = orders.filter(
      (o) => o.description === input.transactionId && String(o.product_id) === input.sku && o.quantity === 1,
    );
    return matches.length === 1 ? (matches[0]?.id ?? null) : null;
  }
  if (!input.sku) return null;
  const game = gameFromSku(input.sku);
  const schema = success.extend({
    orders: z.array(z.object({ order_id: orderId, remark: z.string().nullish(), game_code: z.string() })),
  });
  const { orders } = await read(
    `/v1/games/orders?source=api&search=${search}&game=${encodeURIComponent(game)}`,
    schema,
    undefined,
    true,
  );
  // denom_id is the denomination's name ("60 UC"), not the catalogue id in our SKU. The remark is our
  // per-attempt UUID, so it alone identifies the order.
  const matches = orders.filter((o) => o.remark === input.transactionId && o.game_code === game);
  return matches.length === 1 ? (matches[0]?.order_id ?? null) : null;
}

function callbackUrl() {
  return env.G2BULK_WEBHOOK_SECRET?.startsWith('whsec_') && publicUrl?.startsWith('https://')
    ? `${publicUrl}/api/v1/webhooks/g2bulk`
    : undefined;
}

export const g2bulk: ProviderAdapter = {
  noTestMode: true,
  testOnly: () => !realPurchases, // with noTestMode: no order of any kind outside Production
  isConfigured: () => Boolean(env.G2BULK_API_KEY),
  async quoteOrder(input, quantity) {
    const [current, { balance }] = await Promise.all([
      quote(input, quantity),
      read('/v1/getMe', account, undefined, true),
    ]);
    if (new Prisma.Decimal(current.price).mul(quantity).gt(balance)) {
      throw new ProviderError('G2Bulk', 'Wallet balance is too low');
    }
  },
  async placeOrder(_config, input) {
    if (input.testMode || !z.string().uuid().safeParse(input.transactionId).success) {
      return {
        ...result('REJECTED', null),
        error: 'G2Bulk requires a live order and a persisted attempt UUID',
      };
    }
    let current: Awaited<ReturnType<typeof quote>>;
    try {
      current = await quote(input, 1);
    } catch {
      return {
        ...result('REJECTED', null),
        error: 'G2Bulk live quote or checkout fields could not be verified',
      };
    }
    try {
      if (input.kind === 'giftCard') {
        const order = await read(
          `/v1/products/${input.sku}/purchase`,
          delivery.extend({ product_id: id }),
          {
            quantity: 1,
            description: input.transactionId,
            callback_url: callbackUrl(),
          },
          true,
          undefined,
          input.transactionId,
        );
        if (String(order.product_id) !== input.sku) return result('UNKNOWN', null);
        if (order.status === 'COMPLETED' && order.delivery_items?.length === 1) {
          return result('COMPLETED', order.order_id, current.price, order.delivery_items);
        }
        return result('PROCESSING', order.order_id, current.price);
      }
      const sent = playerFields(current.login, input.fields);
      const response = await read(
        `/v1/games/${encodeURIComponent(current.game!)}/order`,
        success.extend({ order: topupOrder }),
        {
          catalogue_name: current.name,
          player_id: sent.userid,
          server_id: sent.serverid,
          charname: sent.charname,
          remark: input.transactionId,
          callback_url: callbackUrl(),
        },
        true,
        undefined,
        input.transactionId,
      );
      return topupResult(response.order);
    } catch (err) {
      if (
        err instanceof ProviderError &&
        [400, 401, 403, 404, 429].some(
          (status) => err.status === status && err.message === `G2Bulk: HTTP ${status}`,
        )
      ) {
        return { ...result('REJECTED', null), error: err.message };
      }
      // A response may have been lost after charging. Reconcile by the persisted reference. Never resubmit.
      return result('UNKNOWN', null);
    }
  },
  async checkOrder(_config, input) {
    if (input.testMode) return result('UNKNOWN', input.providerOrderId);
    const ref = input.providerOrderId ?? (await findReference(input));
    if (!ref || !/^(?:[1-9]\d*|(?:TOP|ORD)[a-z0-9]+)$/i.test(ref)) return result('UNKNOWN', null);
    if (input.kind === 'topup') {
      const { order } = await read(
        `/v1/games/orders/${ref}`,
        success.extend({ order: topupOrder }),
        undefined,
        true,
      );
      return order.order_id === ref ? topupResult(order, ref) : result('UNKNOWN', ref);
    }
    try {
      // Build the authenticated delivery URL from the stored order ID, never from a provider supplied URL.
      const order = await read(`/v1/orders/${ref}/delivery`, delivery, undefined, true);
      if (
        order.order_id !== ref ||
        (order.product_id !== undefined && String(order.product_id) !== input.sku)
      )
        return result('UNKNOWN', ref);
      if (
        order.status === 'COMPLETED' &&
        order.delivery_items?.length === 1 &&
        String(order.product_id) === input.sku
      ) {
        return result('COMPLETED', ref, null, order.delivery_items);
      }
      return result('PROCESSING', ref);
    } catch (err) {
      if (err instanceof ProviderError && err.status === 410) return result('FAILED', ref);
      return result('UNKNOWN', ref);
    }
  },
  async fetchBalance() {
    const { balance } = await read('/v1/getMe', account, undefined, true);
    return {
      currency: 'USD',
      balances: [{ currency: 'USD', available: String(balance), reserved: '0', pending: '0' }],
    };
  },
  async verifyPlayer(_config, { kind, sku, fields: player }) {
    if (kind !== 'topup' || !player.playerId) {
      return { valid: null, playerName: null, message: null };
    }
    // A login game would need the password sent to a lookup: never. The supplier's operator checks it instead.
    // Without a server the game needs, every player would be invalid.
    const requirements = await read('/v1/games/fields', fields, { game: gameFromSku(sku) });
    if (loginOf(requirements) || (requirements.info.fields.includes('serverid') && !player.serverId)) {
      return { valid: null, playerName: null, message: null, unsupported: true };
    }
    const result = await read(
      '/v1/games/checkPlayerId',
      z.object({
        valid: z.enum(['valid', 'invalid']),
        name: z.string().nullish(),
      }),
      {
        game: gameFromSku(sku),
        user_id: player.playerId,
        server_id: player.serverId,
        charname: player.username,
      },
      false,
      400, // An ID the game doesn't know: 400 with {"valid":"invalid"}
    );
    // Games without a check answer "valid" to any text, with this in place of the name
    if (/^no validation/i.test(result.name ?? '')) {
      return { valid: null, playerName: null, message: null, unsupported: true };
    }
    return { valid: result.valid === 'valid', playerName: result.name || null, message: null };
  },
  async fetchServers(_config, { sku }) {
    const game = gameFromSku(sku);
    const result = await read('/v1/games/servers', gameServers, { game }, false, 403);
    if ('servers' in result) {
      return Object.entries(result.servers).map(([value, label]) => ({
        value,
        label: (game === 'wuwa' ? wuwaServerNames[value] : undefined) ?? serverNames[label] ?? label,
      }));
    }
    // Login games name their servers only in the notes ("charname = server [Asia, Europe, Americas]")
    const login = loginOf(await read('/v1/games/fields', fields, { game }));
    return login?.charname === 'server'
      ? login.servers.map((value) => ({ value, label: serverNames[value] ?? value }))
      : [];
  },
  async *fetchCatalog() {
    const listed = await read('/v1/games', games);
    const vouchers = await read('/v1/products', products);
    const voucherIds = new Set<number>();
    const giftCards = vouchers.products.map((item) => {
      if (voucherIds.has(item.id)) throw new ProviderError('G2Bulk', 'Duplicate gift card SKU');
      voucherIds.add(item.id);
      const region = g2bulkComparisonRegion(item.title, item.category_title);
      return {
        sku: String(item.id),
        name: item.title,
        imageUrl: imageOf(item.image_url),
        platform: item.category_title.slice(0, 50) || null,
        tags: [item.category_title],
        regionCode: region,
        regionName: null,
        denomination: item.face_value === null ? null : String(item.face_value),
        denominationCurrency: null,
        price: String(item.unit_price),
        currency: 'USD',
        inStock: item.stock !== 0,
        stockQuantity: item.stock === -1 ? null : item.stock,
      };
    });
    if (giftCards.length) yield { topups: [], giftCards };
    const topups: TopupItem[] = [];
    const seen = new Set<string>();
    const gameCodes = new Set<string>();
    for (const game of listed.games) {
      if (game.code === '.' || game.code === '..' || gameCodes.has(game.code)) {
        throw new ProviderError('G2Bulk', 'Invalid or duplicate game identity');
      }
      gameCodes.add(game.code);
    }
    for (let start = 0; start < listed.games.length; start += 6) {
      const group = await Promise.all(
        listed.games.slice(start, start + 6).map(async (game) => {
          const code = encodeURIComponent(game.code);
          const result = await read(`/v1/games/${code}/catalogue`, catalogue);
          if (result.game.code !== game.code)
            throw new ProviderError('G2Bulk', 'Catalogue game identity mismatch');
          const requirements = result.catalogues?.length
            ? await read('/v1/games/fields', fields, { game: game.code }).catch((error: unknown) => {
                // Some listed games have denominations but no published checkout field record.
                if (error instanceof ProviderError && (error.status === 404 || error.status === 200))
                  return null;
                throw error;
              })
            : null;
          return { game, code, result, requirements };
        }),
      );
      for (const { game, code, result, requirements } of group) {
        for (const item of result.catalogues ?? []) {
          const sku = `${code}:${item.id}`;
          if (sku.length > 120 || seen.has(sku))
            throw new ProviderError('G2Bulk', 'Invalid or duplicate top-up SKU');
          seen.add(sku);
          const region = g2bulkComparisonRegion(item.name, game.name, sku);
          topups.push({
            sku,
            name: item.name,
            gameName: game.name,
            gameKey: game.code,
            gameImageUrl: imageOf(game.image_url),
            gameTags: [],
            price: String(item.amount),
            currency: 'USD',
            // The catalogue supplies a price but no stock guarantee or authoritative region.
            inStock: null,
            stockQuantity: null,
            needsPlayerId: requirements?.info.fields.includes('userid') ?? null,
            needsServerId: requirements?.info.fields.includes('serverid') ?? null,
            regionName: region === 'GLB' ? 'Global' : region,
            regionCode: region,
          });
        }
      }
    }
    if (topups.length === 0 && giftCards.length === 0) {
      throw new ProviderError('G2Bulk', 'Empty inventory response');
    }
    if (topups.length) yield { topups, giftCards: [] };
  },
};
