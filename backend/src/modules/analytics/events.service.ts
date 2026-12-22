import { prisma } from '../../lib/prisma';
import type { VisitorEventsBody } from './analytics.schema';

/** Known sites, so "m.facebook.com" and "l.facebook.com" count as one source */
const SOURCES: [RegExp, string][] = [
  [/(^|\.)google\./, 'google'],
  [/(^|\.)(facebook|fb)\.(com|me)$/, 'facebook'],
  [/(^|\.)instagram\.com$/, 'instagram'],
  [/(^|\.)tiktok\.com$/, 'tiktok'],
  [/(^|\.)(t\.co|twitter\.com|x\.com)$/, 'x'],
  [/(^|\.)youtube\.com$/, 'youtube'],
  [/(^|\.)snapchat\.com$/, 'snapchat'],
  [/(^|\.)bing\.com$/, 'bing'],
  [/(^|\.)whatsapp\.(com|net)$/, 'whatsapp'],
  [/(^|\.)telegram\.(org|me)$|^t\.me$/, 'telegram'],
  [/(^|\.)reddit\.com$/, 'reddit'],
];

function hostOf(referrer: string | undefined) {
  if (!referrer) return null;
  try {
    return new URL(referrer.includes('://') ? referrer : `https://${referrer}`).hostname
      .toLowerCase()
      .slice(0, 255);
  } catch {
    return null;
  }
}

function sourceOf(utmSource: string | undefined, host: string | null) {
  if (utmSource) return utmSource.toLowerCase().slice(0, 100);
  if (!host) return null;
  return SOURCES.find(([re]) => re.test(host))?.[1] ?? host.replace(/^www\./, '').slice(0, 100);
}

/**
 * Saves one batch of anonymous store events. Product slugs and package ids are resolved in two queries (no N+1);
 * unknown ones are kept as page events without a product. Purchases never come from here (recordPurchase).
 */
export async function ingest(body: VisitorEventsBody) {
  const slugs = [...new Set(body.events.flatMap((e) => (e.productSlug ? [e.productSlug] : [])))];
  const packageIds = [...new Set(body.events.flatMap((e) => (e.packageId ? [e.packageId] : [])))];
  const [products, packages] = await Promise.all([
    slugs.length
      ? prisma.product.findMany({ where: { slug: { in: slugs } }, select: { id: true, slug: true } })
      : [],
    packageIds.length
      ? prisma.productPackage.findMany({
          where: { id: { in: packageIds } },
          select: { id: true, productRegion: { select: { productId: true } } },
        })
      : [],
  ]);
  const productBySlug = new Map(products.map((p) => [p.slug, p.id]));
  const productByPackage = new Map(packages.map((p) => [p.id, p.productRegion.productId]));

  await prisma.visitorEvent.createMany({
    data: body.events.map((e) => {
      const host = hostOf(e.referrer);
      return {
        type: e.type,
        visitorId: body.visitorId,
        sessionId: body.sessionId,
        path: e.path,
        locale: e.locale ?? null,
        // A package pick names only the package: its product comes from the catalog
        productId:
          (e.packageId && productByPackage.get(e.packageId)) ||
          (e.productSlug && productBySlug.get(e.productSlug)) ||
          null,
        packageId: e.packageId && productByPackage.has(e.packageId) ? e.packageId : null,
        value: e.value ?? null,
        referrer: host,
        source: sourceOf(e.utm?.source, host),
        medium: e.utm?.medium?.toLowerCase() || null,
        campaign: e.utm?.campaign || null,
        device: body.device ?? null,
      };
    }),
  });
}

/** Visitor events are kept for a year: enough for yearly comparisons, and the table stays small */
export async function pruneOldEvents() {
  const cutoff = new Date(Date.now() - 365 * 24 * 60 * 60 * 1000);
  await prisma.visitorEvent.deleteMany({ where: { createdAt: { lt: cutoff } } });
}
