import { z } from 'zod';

/** Random ids the store makes in the shopper's browser ("v_…", "s_…"): letters, digits, _ and - only */
const browserId = z
  .string()
  .trim()
  .regex(/^[\w-]{8,40}$/, 'Invalid id');
/** No control characters: Postgres refuses a NUL in text, which would turn a bad request into a server error */
const text = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .regex(/^\P{Cc}*$/u, 'Invalid characters');
/** Cookies and click ids are plain ASCII; anything else came from a crafted link */
const ascii = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .regex(/^[\x20-\x7E]*$/, 'Invalid characters');
const shortText = text(100);

/**
 * The visit an order came from, sent by the store with the order: anonymous ids and the ad platforms' own click
 * cookies, so the server-side purchase can be matched to the ad. Never names, emails, phones or game data
 */
export const trackingContext = z
  .object({
    visitorId: browserId,
    sessionId: browserId,
    /** Meta: _fbp and _fbc cookies */
    fbp: ascii(200),
    fbc: ascii(500),
    /** TikTok: _ttp cookie and the ttclid of the ad click */
    ttp: ascii(200),
    ttclid: ascii(500),
    /** Google Ads click id and the GA4 client id (from the _ga cookie) */
    gclid: ascii(500),
    gaClientId: ascii(100),
    userAgent: ascii(500),
    /** The store page the order was placed from (no query string) */
    pageUrl: ascii(500),
    /** Only with this is the purchase sent to the ad platforms (the store always sets it: see the privacy policy) */
    adConsent: z.boolean(),
    /** The shopper's IP, added by the store's server (ad platforms use it to match the click) */
    ip: ascii(45),
  })
  .partial();
export type TrackingContext = z.infer<typeof trackingContext>;

const storePath = text(255)
  .min(1)
  .regex(/^\/[^\s?#]*$/, 'A store path without query, starting with /');

export const visitorEventInput = z.object({
  type: z.enum(['PAGE_VIEW', 'VIEW_ITEM', 'SELECT_PACKAGE', 'BEGIN_CHECKOUT']),
  path: storePath,
  locale: z.enum(['ar', 'en']).optional(),
  productSlug: text(120).optional(),
  packageId: z.string().uuid().optional(),
  value: z.number().min(0).max(1_000_000).optional(),
  /** The site the visit came from: host only */
  referrer: text(255).optional(),
  utm: z.object({ source: shortText, medium: shortText, campaign: shortText }).partial().optional(),
});

export const visitorEventsBody = z.object({
  visitorId: browserId,
  sessionId: browserId,
  device: z.enum(['mobile', 'tablet', 'desktop']).optional(),
  events: z.array(visitorEventInput).min(1).max(20),
});
export type VisitorEventsBody = z.infer<typeof visitorEventsBody>;

const day = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD')
  .refine((d) => {
    const t = new Date(`${d}T00:00:00Z`);
    return !Number.isNaN(t.getTime()) && t.toISOString().startsWith(d);
  }, 'Not a real date');
export const rangeQuery = z.object({ from: day.optional(), to: day.optional() });
export type RangeQuery = z.infer<typeof rangeQuery>;

export const productsStatsQuery = rangeQuery.extend({
  q: z.string().trim().max(100).optional(),
  sort: z.enum(['views', 'purchases', 'revenue', 'conversion']).default('views'),
});
export type ProductsStatsQuery = z.infer<typeof productsStatsQuery>;

export const sessionsQuery = rangeQuery.extend({
  productId: z.string().uuid().optional(),
  outcome: z.enum(['all', 'checkout', 'purchase', 'bounce']).default('all'),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(25),
});
export type SessionsQuery = z.infer<typeof sessionsQuery>;

export const sessionParams = z.object({ sessionId: browserId });

const PIXEL_ID: Record<string, RegExp> = {
  GTM: /^GTM-[A-Z0-9]{4,12}$/,
  GA4: /^G-[A-Z0-9]{4,16}$/,
  META: /^\d{8,20}$/,
  TIKTOK: /^[A-Z0-9]{10,30}$/,
  GOOGLE_ADS: /^AW-\d{6,14}$/,
  SNAP: /^[a-f0-9-]{20,40}$/i,
};

const pixelPath = z
  .string()
  .trim()
  .min(1)
  .max(255)
  .regex(/^\/[^\s?#]*$/, 'A store path starting with /, e.g. /products/pubg-mobile or /products/*');

const pixelFields = z.object({
  platform: z.enum(['GTM', 'GA4', 'META', 'TIKTOK', 'GOOGLE_ADS', 'SNAP']),
  name: z.string().trim().min(1).max(80),
  pixelId: z.string().trim().min(1).max(120),
  conversionLabel: z.string().trim().max(120).nullable().optional(),
  /** A string sets it, null clears it, left out keeps it */
  serverToken: z.string().trim().min(10).max(2000).nullable().optional(),
  testEventCode: z.string().trim().max(60).nullable().optional(),
  scope: z.enum(['ALL', 'PAGES']),
  paths: z.array(pixelPath).max(200),
  isActive: z.boolean(),
});

function checkPixel(
  p: { platform?: string; pixelId?: string; scope?: string; paths?: string[] },
  ctx: z.RefinementCtx,
) {
  if (p.platform && p.pixelId && !PIXEL_ID[p.platform]!.test(p.pixelId)) {
    ctx.addIssue({ code: 'custom', path: ['pixelId'], message: `Not a valid ${p.platform} id` });
  }
  if (p.scope === 'PAGES' && p.paths && p.paths.length === 0) {
    ctx.addIssue({ code: 'custom', path: ['paths'], message: 'Choose at least one page' });
  }
}

export const createPixelBody = pixelFields
  .extend({
    // Only here: with .partial() a default would still apply, so changing one field would reset these
    scope: pixelFields.shape.scope.default('ALL'),
    paths: pixelFields.shape.paths.default([]),
    isActive: pixelFields.shape.isActive.default(true),
  })
  .strict()
  .superRefine(checkPixel);
export type CreatePixelBody = z.infer<typeof createPixelBody>;
export const updatePixelBody = pixelFields.partial().strict().superRefine(checkPixel);
export type UpdatePixelBody = z.infer<typeof updatePixelBody>;
export { PIXEL_ID };
