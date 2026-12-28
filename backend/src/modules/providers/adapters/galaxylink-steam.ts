import { realPurchases } from '../../../config/env';
import { GalaxyLinkError, NAME, call, get } from './galaxylink-client';
import { priceJumped, result, writeFailure } from './orders';
import { steamRegionOf } from './steam-countries';
import type { CheckOrderInput, OrderResult, PlaceOrderInput } from './types';
import { ProviderError, absoluteUrl, bool, decimal, int, isObject, pickArray, str } from './utils';

/**
 * GalaxyLink Steam Gifts: a game sent as a gift to the customer's Steam account, through their quick invite link.
 *
 * Catalogue: GET /steam-gifts/apps (search), POST /steam-gifts/apps/batch (≤ 5 games). A game has packages (its
 * editions), each priced per region. Thousands of games: only the ones added from the dashboard are saved
 * (steam-games.service), as top-ups with the SKU below.
 * Order: POST /orders/steam-gift → GET /orders/steam-gift/info until completed or refunded. `shipped` means the gift
 * waits for the customer to accept it, for days sometimes.
 */

/** steam:<region>:<AppID>:<package id> */
const SKU = /^steam:([A-Z]{2,5}):(\d{1,10}):(\d{1,10})$/;
export const STEAM_SKU_PREFIX = 'steam:';
export const steamSku = (region: string, appId: number, packageId: number) =>
  `${STEAM_SKU_PREFIX}${region}:${appId}:${packageId}`;
export const isSteamSku = (sku: string | undefined) => sku?.startsWith(STEAM_SKU_PREFIX) ?? false;

export function parseSteamSku(sku: string) {
  const m = SKU.exec(sku);
  return m && { region: m[1]!, appId: Number(m[2]), packageId: Number(m[3]) };
}

/** The most games one batch request may ask for */
export const STEAM_BATCH = 5;

export type SteamEdition = {
  packageId: number;
  name: string;
  /** What it costs us in the region; null = not sold there */
  price: string | null;
  currency: string;
  inStock: boolean;
  discountPercent: number | null;
  discountEndsAt: Date | null;
};
export type SteamGame = {
  appId: number;
  name: string;
  description: string | null;
  imageUrl: string | null;
  tags: string[];
  editions: SteamEdition[];
};

function toDate(value: unknown) {
  const at = new Date(str(value) ?? NaN);
  return Number.isNaN(at.getTime()) ? null : at;
}

function toGame(row: Record<string, unknown>, region: string): SteamGame | null {
  const appId = int(row.app_id);
  const name = str(row.name);
  if (!appId || !name) return null;
  const editions = pickArray(row.packages, []).flatMap((p): SteamEdition[] => {
    const packageId = int(p.package_id);
    if (!packageId) return [];
    const offer = pickArray(p.prices, []).find((x) => str(x.region) === region);
    const price = decimal(offer?.price);
    return [
      {
        packageId,
        name: str(p.name) ?? name,
        price,
        currency: (str(offer?.currency) ?? 'USD').toUpperCase().slice(0, 10),
        inStock: price !== null && Number(price) > 0 && bool(offer?.in_stock) === true,
        discountPercent: int(p.discount_percent),
        discountEndsAt: toDate(p.discount_end_date),
      },
    ];
  });
  return {
    appId,
    name,
    description: str(row.description),
    imageUrl: absoluteUrl(row.image),
    tags: Array.isArray(row.tags) ? row.tags.map(String) : [],
    editions,
  };
}

/** A page of the games GalaxyLink sells in the region, by name or exact AppID */
export async function searchGames(
  base: string,
  { search, region, limit, offset }: { search: string; region: string; limit: number; offset: number },
) {
  const body = await get(base, '/steam-gifts/apps', { type: 'game', region, limit, offset, search });
  return {
    total: int(body.total) ?? 0,
    games: pickArray(body.items, []).flatMap((r) => toGame(r, region) ?? []),
  };
}

/** Up to STEAM_BATCH games with today's prices. A game left out of the answer is no longer sold */
export async function gamesByIds(
  base: string,
  appIds: number[],
  region: string,
  options: { quick?: boolean } = {},
): Promise<SteamGame[]> {
  const body = await call(base, '/steam-gifts/apps/batch', {
    body: { app_ids: appIds, regions: [region] },
    read: true,
    ...options,
  });
  // Not the same as no games: read as that, every game would go out of stock
  if (!Array.isArray(body.items)) throw new ProviderError(NAME, 'unexpected answer');
  return pickArray(body.items, []).flatMap((r) => toGame(r, region) ?? []);
}

/** The regions an edition can be bought in now */
export async function editionRegions(base: string, sku: string): Promise<Set<string>> {
  const item = parseSteamSku(sku);
  if (!item) throw new ProviderError(NAME, `not a Steam game: ${sku}`);
  // No region asked for: every one comes back
  const body = await call(base, '/steam-gifts/apps/batch', {
    body: { app_ids: [item.appId] },
    read: true,
    quick: true,
  });
  if (!Array.isArray(body.items)) throw new ProviderError(NAME, 'unexpected answer');
  const pack = pickArray(body.items, [])
    .flatMap((game) => pickArray(game.packages, []))
    .find((p) => int(p.package_id) === item.packageId);
  return new Set(
    pickArray(pack?.prices, []).flatMap((p) => {
      const region = str(p.region);
      return region && bool(p.in_stock) === true && Number(decimal(p.price)) > 0 ? [region] : [];
    }),
  );
}

/** The edition's price and stock now, in the region of the customer's account. Throws when it can't be bought, or costs more than maxIncreasePct above ours */
async function liveEdition(
  base: string,
  {
    sku,
    fields,
    expectedPrice,
    maxIncreasePct,
  }: Pick<PlaceOrderInput, 'sku' | 'fields' | 'expectedPrice' | 'maxIncreasePct'>,
) {
  const saved = parseSteamSku(sku);
  if (!saved) throw new ProviderError(NAME, `not a Steam game: ${sku}`);
  const item = { ...saved, region: steamRegionOf(fields.steamCountry ?? '') ?? saved.region };
  const [game] = await gamesByIds(base, [item.appId], item.region, { quick: true });
  const edition = game?.editions.find((e) => e.packageId === item.packageId);
  if (!edition?.price) throw new ProviderError(NAME, 'the game is no longer sold in this region');
  if (!edition.inStock) throw new ProviderError(NAME, 'out of stock');
  if (priceJumped(edition.price, expectedPrice, maxIncreasePct))
    throw new ProviderError(
      NAME,
      `price went up to ${edition.price} ${edition.currency} (synced ${expectedPrice})`,
    );
  return { ...item, price: edition.price, currency: edition.currency };
}

/** Before the customer pays: still sold, at our price, and our balance covers it */
export async function quoteGift(
  base: string,
  input: Pick<PlaceOrderInput, 'sku' | 'fields' | 'expectedPrice' | 'maxIncreasePct'>,
) {
  const [live, wallet] = await Promise.all([
    liveEdition(base, input),
    // Outside Production gifts are only simulated: the balance doesn't matter
    realPurchases ? get(base, '/client/balance', {}, { quick: true }) : null,
  ]);
  if (!wallet) return;
  const balance = decimal(isObject(wallet.balance) ? wallet.balance.balance : null);
  if (balance === null || Number(balance) < Number(live.price))
    throw new ProviderError(NAME, 'balance too low');
}

const ORDER_EXISTS = -22;
const ORDER_NOT_FOUND = -44;
const BAD_INVITE = -167;
/** Refunded because of what the customer gave: the link, or a country that isn't the account's */
const CUSTOMER_FIXES = ['INVALID_INVITE_LINK', 'TRANSACTION_CREATION_FAILED'];
/** Refused before anything was charged */
const REFUSED = new Set([-20, -21, -23, -24, -50, -51, -161, -164, -165, -166]);

function fromInfo(body: Record<string, unknown>): OrderResult {
  const status = str(body.status)?.toLowerCase() ?? '';
  const problem = isObject(body.error) ? body.error : {};
  const code = str(problem.code);
  const error = code ? `GalaxyLink: ${str(problem.message) ?? code} (${code})` : null;
  const extra = {
    providerOrderId: str(body.order_id),
    price: decimal(body.price),
    currency: str(body.currency)?.toUpperCase().slice(0, 10) ?? 'USD',
  };
  if (status === 'completed') return result('COMPLETED', extra);
  if (status === 'shipped') return result('PROCESSING', { ...extra, waitingFor: 'ACCEPT_GIFT' });
  // The money is back: only now may it be bought again. Their error text alone never means that
  if (status === 'refunded')
    return result('FAILED', {
      ...extra,
      error: error ?? 'GalaxyLink cancelled the gift and refunded it',
      ...(code && CUSTOMER_FIXES.includes(code) && { waitingFor: 'NEW_INVITE' as const }),
    });
  return result('PROCESSING', { ...extra, error });
}

export async function placeGift(base: string, input: PlaceOrderInput): Promise<OrderResult> {
  const invite = input.fields.steamInvite;
  if (!invite)
    return result('REJECTED', { error: 'the Steam invite link is missing', waitingFor: 'NEW_INVITE' });
  if (input.testMode) return simulatePlace(input, invite);

  let live: Awaited<ReturnType<typeof liveEdition>>;
  try {
    live = await liveEdition(base, input);
  } catch (err) {
    return result('REJECTED', { error: err instanceof Error ? err.message : 'price check failed' });
  }

  try {
    const answer = await call(base, '/orders/steam-gift', {
      body: {
        partner_order_id: input.transactionId,
        package_id: live.packageId,
        region: live.region,
        invite_url: invite,
      },
    });
    const placed = fromInfo(answer);
    return { ...placed, price: placed.price ?? live.price };
  } catch (err) {
    // No code of theirs: even a plain "4xx" doesn't say whether it went through. The next check asks about it
    if (!(err instanceof GalaxyLinkError))
      return result('UNKNOWN', { error: err instanceof Error ? err.message : 'request failed' });
    if (err.code === BAD_INVITE) return result('REJECTED', { error: err.message, waitingFor: 'NEW_INVITE' });
    if (REFUSED.has(err.code)) return result('REJECTED', { error: err.message });
    if (err.code !== ORDER_EXISTS) return result('UNKNOWN', { error: err.message });
    try {
      // Sent before (its answer was lost): what became of that one
      const first = await infoOf(base, input.transactionId);
      return first.state === 'REJECTED' ? { ...first, state: 'UNKNOWN' } : first;
    } catch (inner) {
      return writeFailure(inner);
    }
  }
}

async function infoOf(base: string, transactionId: string): Promise<OrderResult> {
  try {
    return fromInfo(
      await get(base, '/orders/steam-gift/info', { partner_order_id: transactionId }, { quick: true }),
    );
  } catch (err) {
    if (err instanceof GalaxyLinkError && err.code === ORDER_NOT_FOUND)
      return result('REJECTED', { error: 'GalaxyLink has no such order' });
    throw err;
  }
}

export async function checkGift(base: string, input: CheckOrderInput): Promise<OrderResult> {
  if (input.testMode) return simulateCheck(input);
  const res = await infoOf(base, input.transactionId);
  // They took it before: "no such order" is their mistake, and buying again could send two
  return res.state === 'REJECTED' && input.providerOrderId ? { ...res, state: 'UNKNOWN' } : res;
}

// ── Test orders ─────────────────────────────────────────────────────────
// GalaxyLink has no test mode. Test orders play a gift's steps here, without calling it.

/** A link ending in this one is refused, to try the "send a new link" step */
const SIMULATED_BAD_LINK = /\/BADLINK\d?$/i;
const SHIPPED_AFTER_MS = 15_000;
const COMPLETED_AFTER_MS = 90_000;
const simulated = new Map<string, number>();

function simulatePlace({ transactionId, expectedPrice }: PlaceOrderInput, invite: string): OrderResult {
  if (SIMULATED_BAD_LINK.test(invite))
    return result('REJECTED', {
      error: 'Simulated: the invite link does not work',
      waitingFor: 'NEW_INVITE',
    });
  simulated.set(transactionId, Date.now());
  return result('PROCESSING', {
    providerOrderId: `TEST-${transactionId}`,
    price: expectedPrice,
    currency: 'USD',
  });
}

function simulateCheck({ transactionId, providerOrderId }: CheckOrderInput): OrderResult {
  // Forgotten by a restart: it starts again from now
  if (!simulated.has(transactionId)) simulated.set(transactionId, Date.now());
  const age = Date.now() - simulated.get(transactionId)!;
  if (age < SHIPPED_AFTER_MS) return result('PROCESSING', { providerOrderId });
  if (age < COMPLETED_AFTER_MS) return result('PROCESSING', { providerOrderId, waitingFor: 'ACCEPT_GIFT' });
  simulated.delete(transactionId);
  return result('COMPLETED', { providerOrderId });
}
