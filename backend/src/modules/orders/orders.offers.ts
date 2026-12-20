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
    ({ provider, adapter }) =>
      (!serverProviderId || provider.id === serverProviderId) &&
      (isTest ? !adapter.noTestMode : !adapter.testOnly?.()),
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
      );
      return true;
    } catch {
      // A failed live quote is not a basis for taking payment. Try another eligible supplier.
    }
  }
  return false;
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

/** Our checkout field kinds → the words the adapters use */
export function adapterFields(data: Record<string, unknown>) {
  const get = (k: string) => (typeof data[k] === 'string' ? (data[k] as string) : undefined);
  return {
    playerId: get('PLAYER_ID'),
    serverId: get('SERVER_ID'),
    username: get('USERNAME'),
    email: get('EMAIL'),
    phone: get('PHONE'),
  };
}
