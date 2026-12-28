import { Prisma } from '@prisma/client';
import { openSealed, sealCode } from '../../lib/code-vault';
import { prisma } from '../../lib/prisma';
import { getRates } from '../exchange-rates/exchange-rates.service';
import {
  type OfferView,
  fromGiftCard,
  fromTopup,
  giftCardSelect,
  topupSelect,
  usable,
} from '../products/packages.service';
import { getAdapter } from '../providers/adapters';
import type { ProviderAdapter, ProviderConfig } from '../providers/adapters/types';

/** A provider item that can fill a package, with what it takes to order it */
export type SellOffer = OfferView & {
  adapter: ProviderAdapter;
  config: ProviderConfig;
};

export function eligibleOffers(offers: SellOffer[], isTest: boolean, serverProviderId?: string | null) {
  return offers.filter(
    ({ provider, adapter, sku }) =>
      (!serverProviderId || provider.id === serverProviderId) &&
      (isTest ? !adapter.noTestMode || adapter.simulates?.(sku) === true : !adapter.testOnly?.()),
  );
}

export async function hasPayableOffer(
  offers: SellOffer[],
  checkout: Record<string, unknown>,
  quantity: number,
  maxIncreasePct: number,
) {
  for (const offer of offers) {
    try {
      await offer.adapter.quoteOrder?.(
        {
          kind: offer.kind === 'TOPUP' ? 'topup' : 'giftCard',
          sku: offer.sku,
          fields: adapterFields(checkout),
          expectedPrice: offer.price,
          maxIncreasePct,
        },
        quantity,
        offer.config,
      );
      return true;
    } catch {
      // A failed live quote is not a basis for taking payment. Try another eligible supplier.
    }
  }
  return false;
}

/**
 * A Steam game now costs more than the customer paid for it (a sale ended while the order waited): bought anyway, it
 * would be sold at a loss. Without exchange rates nothing is said, the adapter's own price check still applies.
 */
export async function costsMoreThanPaid(
  offer: SellOffer,
  unitPrice: Prisma.Decimal,
  currency: string,
  maxIncreasePct: number,
) {
  const rate = (await getRates().catch(() => null))?.rates[currency.toUpperCase()];
  if (!rate || offer.priceUsd === null) return false;
  return offer.priceUsd * rate > Number(unitPrice) * (1 + maxIncreasePct / 100);
}

export async function providerConfigs(ids: string[]) {
  const rows = await prisma.provider.findMany({
    where: { id: { in: ids } },
    select: { id: true, slug: true, apiBaseUrl: true, settings: true },
  });
  return new Map(
    rows.map((p) => [
      p.id,
      {
        slug: p.slug,
        config: {
          apiBaseUrl: p.apiBaseUrl,
          settings: (p.settings ?? {}) as Record<string, unknown>,
        } satisfies ProviderConfig,
      },
    ]),
  );
}

/**
 * Every item linked to the package that can be ordered now (in stock, active and configured provider,
 * a price we can compare), cheapest first.
 */
export async function sellOffers(packageId: string): Promise<SellOffer[]> {
  const [links, rates] = await Promise.all([
    prisma.packageOffer.findMany({
      where: { packageId },
      select: { topup: { select: topupSelect }, giftCard: { select: giftCardSelect } },
    }),
    getRates().catch(() => null),
  ]);
  const views = links
    .map((l) => (l.topup ? fromTopup(l.topup, rates) : l.giftCard ? fromGiftCard(l.giftCard, rates) : null))
    .filter((o): o is OfferView => o !== null && usable(o));
  const configs = await providerConfigs([...new Set(views.map((o) => o.provider.id))]);

  const out: SellOffer[] = [];
  for (const o of views) {
    const provider = configs.get(o.provider.id);
    const adapter = provider && getAdapter(provider.slug);
    if (!provider || !adapter?.placeOrder || !adapter.isConfigured()) continue;
    out.push({ ...o, adapter, config: provider.config });
  }
  return out.sort((a, b) => a.priceUsd! - b.priceUsd!);
}

/**
 * The game account an order is for, in lower case: the player ID, else the username, email or phone. The server is
 * left out: a player ID belongs to one player.
 */
export function accountKeyOf(data: Record<string, unknown>) {
  for (const kind of ['PLAYER_ID', 'USERNAME', 'EMAIL', 'PHONE']) {
    const v = data[kind];
    if (typeof v === 'string' && v.trim()) return v.trim().toLowerCase().slice(0, 254);
  }
  // Only the first part of an invite link names the Steam account: the rest is new in every link
  const steam = /\/p\/([^/]+)\//.exec(typeof data.STEAM_INVITE === 'string' ? data.STEAM_INVITE : '');
  if (steam?.[1]) return `steam:${steam[1].toLowerCase()}`;
  return null;
}

/** Our checkout field kinds → the words the adapters use */
export function adapterFields(data: Record<string, unknown>) {
  const get = (k: string) => (typeof data[k] === 'string' ? (data[k] as string) : undefined);
  return {
    playerId: get('PLAYER_ID'),
    serverId: get('SERVER_ID'),
    username: get('USERNAME'),
    email: get('EMAIL'),
    phone: get('PHONE'),
    steamInvite: get('STEAM_INVITE'),
    steamCountry: get('STEAM_COUNTRY'),
    password: secret(get('PASSWORD')),
  };
}

/** A stored secret opened for the provider; one that can't be opened is left out, so the order is refused */
const secret = (stored: string | undefined) => (stored ? (openSealed(stored) ?? undefined) : undefined);

/**
 * The checkout fields as they are stored: a game account password is encrypted (AES-256-GCM, the code vault's
 * key), so a copy of the database or a backup can't read it. It is opened only to send it to the provider.
 */
export function sealSecrets<T extends Record<string, string>>(data: T): T {
  return data.PASSWORD ? { ...data, PASSWORD: sealCode(data.PASSWORD) } : data;
}

/** Marks an order whose delivery needs the customer's game login; it stays after the password is wiped */
export const LOGIN_TOPUP = 'loginTopup';

/** The longest a game account password is kept, whatever the order's status (a failed order can be retried) */
export const PASSWORD_RETENTION_MS = 72 * 60 * 60 * 1000;

/**
 * Why a login order is held: its password is gone (wiped after the retention time, or after a cancelled order was
 * revived by a late payment) or can't be decrypted. Nothing is sent to any provider; support contacts the customer
 * or refunds the order.
 */
export const LOGIN_MISSING =
  'Account password not available (deleted or unreadable). Nothing was sent to a provider: contact the customer about new login details, or refund the order';

/** True when this order needs a game login and has no usable password left */
export function loginMissing(data: Record<string, unknown>) {
  return data[LOGIN_TOPUP] === 'required' && !adapterFields(data).password;
}

/**
 * Wipes the game account password from orders that are done with it (completed, cancelled, refunded), and from every
 * order and guest checkout older than PASSWORD_RETENTION_MS. A failed order keeps it until then, so it can be retried.
 */
export async function forgetPasswords(orderId?: string) {
  await prisma.$executeRaw`
    UPDATE "orders" SET "checkoutData" = "checkoutData" - 'PASSWORD'
    WHERE "status" IN ('COMPLETED', 'CANCELED', 'REFUNDED') AND "checkoutData" ? 'PASSWORD'
    ${orderId ? Prisma.sql`AND "id" = ${orderId}` : Prisma.empty}`;
}

/** The retention limit, for orders in any status and for guest checkouts (paid ones held for support included) */
export async function forgetOldPasswords() {
  const before = new Date(Date.now() - PASSWORD_RETENTION_MS);
  const orders = await prisma.$executeRaw`
    UPDATE "orders" SET "checkoutData" = "checkoutData" - 'PASSWORD'
    WHERE "checkoutData" ? 'PASSWORD' AND ("createdAt" < ${before} OR "status" IN ('COMPLETED', 'CANCELED', 'REFUNDED'))`;
  const checkouts = await prisma.$executeRaw`
    UPDATE "checkout_sessions" SET "orderDraft" = "orderDraft" #- '{checkoutData,PASSWORD}'
    WHERE "orderDraft" -> 'checkoutData' ? 'PASSWORD' AND ("createdAt" < ${before} OR "orderId" IS NOT NULL)`;
  return orders + checkouts;
}

/** A provider's error text with the password taken out, in case a provider ever echoes it back */
export function hidePassword(text: string | null, password: string | undefined) {
  return text && password ? text.split(password).join('********') : text;
}
