import { Prisma } from '@prisma/client';
import { recordActivity } from '../../lib/activity';
import { prisma } from '../../lib/prisma';
import { toUsd } from '../catalog/catalog.compare';
import { g2bulkComparisonRegion, packKeyOf, packScore, type PackKey } from '../catalog/catalog.match';
import { getRates } from '../exchange-rates/exchange-rates.service';

/**
 * After a G2Bulk sync, links a G2Bulk offer to a GameArc package when it is verifiably the same thing and
 * either fills a gap (no linked offer can take an order) or is cheaper than the best one that can.
 *
 * Verified means: the package's region equals the market G2Bulk states for the item (never assumed), the
 * item matches every offer already linked to the package (kind, numbers, game or brand, units, currency and
 * edition), it is the only such G2Bulk item, it fits no other package of that product region, and for top-ups
 * the player and server fields G2Bulk asks for are exactly the ones the product collects. Everything else is
 * left for review in Compare. Links are only added: existing ones are never touched, so earlier suppliers stay
 * as fallbacks, and an item G2Bulk stops selling stops being usable through the normal sync.
 */

type Reason = 'gap' | 'cheaper';
export type LinkReport = {
  packages: number;
  alreadyLinked: number;
  /** One verified G2Bulk match */
  confirmed: number;
  /** Only region-unconfirmed G2Bulk items match: shown in Compare, never linked */
  comparisonOnly: number;
  /** More than one G2Bulk item fits, or one item fits several packages */
  ambiguous: number;
  /** A verified match whose checkout fields differ from the product's */
  fieldMismatch: number;
  /** Confirmed matches that cover a package nothing else can sell now */
  gaps: number;
  added: {
    packageId: string;
    packageName: string;
    region: string;
    offerId: string;
    sku: string;
    reason: Reason;
    priceUsd: number;
    bestUsd: number | null;
  }[];
};

type Row = {
  id: string;
  name: string;
  family: string | null;
  price: Prisma.Decimal | null;
  currency: string | null;
  inStock: boolean | null;
  provider: { slug: string; isActive: boolean } | null;
};

const offerSelect = {
  providerPrice: true,
  providerCurrency: true,
  inStock: true,
  name: true,
  provider: { select: { slug: true, isActive: true } },
} as const;

export async function linkG2BulkOffers(providerId: string, apply = true): Promise<LinkReport> {
  const report: LinkReport = {
    packages: 0,
    alreadyLinked: 0,
    confirmed: 0,
    comparisonOnly: 0,
    ambiguous: 0,
    fieldMismatch: 0,
    gaps: 0,
    added: [],
  };
  const provider = await prisma.provider.findUnique({
    where: { id: providerId },
    select: { slug: true, isActive: true },
  });
  if (provider?.slug !== 'g2bulk' || (apply && !provider.isActive)) return report;

  const [rates, topups, cards, packages] = await Promise.all([
    getRates().catch(() => null),
    prisma.topup.findMany({
      // G2Bulk reports no top-up stock (null). Prisma's `not: false` would also drop null, so say it plainly.
      where: {
        providerId,
        providerSku: { not: null },
        OR: [{ inStock: null }, { inStock: true }],
        providerPrice: { gt: 0 },
      },
      select: {
        id: true,
        name: true,
        providerSku: true,
        providerPrice: true,
        providerCurrency: true,
        needsPlayerId: true,
        needsServerId: true,
        parent: { select: { name: true } },
      },
    }),
    prisma.giftCard.findMany({
      where: { providerId, inStock: true, providerPrice: { gt: 0 } },
      select: {
        id: true,
        name: true,
        providerSku: true,
        providerPrice: true,
        providerCurrency: true,
        platform: true,
        tags: true,
      },
    }),
    prisma.productPackage.findMany({
      where: { offers: { some: {} } },
      select: {
        id: true,
        nameEn: true,
        productRegionId: true,
        productRegion: {
          select: {
            region: { select: { code: true } },
            product: {
              select: { kind: true, checkoutFields: { where: { required: true }, select: { kind: true } } },
            },
          },
        },
        offers: {
          select: {
            topupId: true,
            giftCardId: true,
            topup: { select: { ...offerSelect, parent: { select: { name: true } } } },
            giftCard: { select: { ...offerSelect, platform: true } },
          },
        },
      },
    }),
  ]);

  type Item = {
    id: string;
    kind: 'topup' | 'gift_card';
    sku: string;
    key: PackKey;
    priceUsd: number | null;
    needs: string | null;
  };
  const byBucket = new Map<string, Item[]>();
  const add = (item: Item) => byBucket.set(item.key.bucket, [...(byBucket.get(item.key.bucket) ?? []), item]);
  for (const t of topups) {
    const family = t.parent?.name ?? null;
    const region = g2bulkComparisonRegion(t.name, family, t.providerSku ?? undefined);
    add({
      id: t.id,
      kind: 'topup',
      sku: t.providerSku!,
      key: packKeyOf({ kind: 'topup', name: t.name, family, region }),
      priceUsd: toUsd(t.providerPrice, t.providerCurrency, rates),
      needs:
        t.needsPlayerId === null || t.needsServerId === null
          ? null
          : [t.needsPlayerId && 'PLAYER_ID', t.needsServerId && 'SERVER_ID'].filter(Boolean).join(','),
    });
  }
  for (const c of cards) {
    const family = c.tags[0] ?? c.platform;
    add({
      id: c.id,
      kind: 'gift_card',
      sku: c.providerSku,
      key: packKeyOf({
        kind: 'gift_card',
        name: c.name,
        family,
        region: g2bulkComparisonRegion(c.name, family),
      }),
      priceUsd: toUsd(c.providerPrice, c.providerCurrency, rates),
      needs: null,
    });
  }

  const planned: (LinkReport['added'][number] & { productRegionId: string })[] = [];
  for (const pack of packages) {
    report.packages += 1;
    const kind = pack.productRegion.product.kind === 'TOPUP' ? 'topup' : 'gift_card';
    const region = pack.productRegion.region.code;
    const rows: Row[] = pack.offers.flatMap((o) => {
      const r = o.topup ?? o.giftCard;
      if (!r) return [];
      const family = o.topup ? (o.topup.parent?.name ?? null) : (o.giftCard?.platform ?? null);
      return [
        {
          id: (o.topupId ?? o.giftCardId)!,
          name: r.name,
          family,
          price: r.providerPrice,
          currency: r.providerCurrency,
          inStock: r.inStock,
          provider: r.provider,
        },
      ];
    });
    if (rows.some((r) => r.provider?.slug === 'g2bulk')) {
      report.alreadyLinked += 1;
      continue;
    }
    const refs = rows.map((r) => packKeyOf({ kind, name: r.name, family: r.family, region }));
    const fits = (bucket: string) =>
      (byBucket.get(bucket) ?? []).filter(
        (item) => item.kind === kind && refs.every((ref) => packScore(ref, item.key) !== null),
      );
    const numbers = refs[0]?.numbers;
    if (numbers === undefined || refs.some((ref) => ref.numbers !== numbers)) continue;
    const matches = fits(`${kind}|${region}|${numbers}`);
    if (matches.length === 0) {
      if (fits(`${kind}|UNKNOWN|${numbers}`).length) report.comparisonOnly += 1;
      continue;
    }
    if (matches.length > 1) {
      report.ambiguous += 1;
      continue;
    }
    const match = matches[0]!;
    if (kind === 'topup') {
      const collected = pack.productRegion.product.checkoutFields
        .map((f) => f.kind)
        .filter((k) => k === 'PLAYER_ID' || k === 'SERVER_ID')
        .sort()
        .join(',');
      if (match.needs === null || match.needs !== collected) {
        report.fieldMismatch += 1;
        continue;
      }
    }
    report.confirmed += 1;
    if (match.priceUsd === null) continue;
    const prices = rows
      .filter((r) => r.provider?.isActive && r.inStock === true)
      .map((r) => toUsd(r.price, r.currency, rates))
      .filter((p): p is number => p !== null);
    const bestUsd = prices.length ? Math.min(...prices) : null;
    if (bestUsd === null) report.gaps += 1;
    if (bestUsd !== null && match.priceUsd >= bestUsd) continue;
    planned.push({
      packageId: pack.id,
      packageName: pack.nameEn,
      productRegionId: pack.productRegionId,
      region,
      offerId: match.id,
      sku: match.sku,
      reason: bestUsd === null ? 'gap' : 'cheaper',
      priceUsd: match.priceUsd,
      bestUsd,
    });
  }

  // One G2Bulk item for two packages of one product region means the packages differ in a way names don't show
  const useOf = (p: (typeof planned)[number]) => `${p.productRegionId}|${p.offerId}`;
  const uses = new Map<string, number>();
  for (const p of planned) uses.set(useOf(p), (uses.get(useOf(p)) ?? 0) + 1);
  for (const { productRegionId, ...p } of planned) {
    if ((uses.get(useOf({ productRegionId, ...p })) ?? 0) > 1) {
      report.ambiguous += 1;
      report.confirmed -= 1;
      continue;
    }
    report.added.push(p);
  }
  if (!apply || report.added.length === 0) return report;

  const topupIds = new Set(topups.map((t) => t.id));
  const created = await prisma.packageOffer.createMany({
    data: report.added.map((p) =>
      topupIds.has(p.offerId)
        ? { packageId: p.packageId, topupId: p.offerId }
        : { packageId: p.packageId, giftCardId: p.offerId },
    ),
    skipDuplicates: true,
  });
  recordActivity({
    area: 'CATALOG',
    action: 'package.g2bulk_linked',
    message: `G2Bulk linked to ${created.count} package(s): verified match, filling a gap or cheaper than the best available supplier`,
    target: { type: 'provider', id: providerId, label: 'G2Bulk' },
    details: report.added.map(({ packageId, packageName, region, sku, reason, priceUsd, bestUsd }) => ({
      packageId,
      packageName,
      region,
      sku,
      reason,
      priceUsd,
      bestUsd,
    })),
    actorId: null,
  });
  return report;
}
