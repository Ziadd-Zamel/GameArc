import type { TrackingPixel } from '@prisma/client';
import { openSealed, sealCode } from '../../lib/code-vault';
import { prisma } from '../../lib/prisma';
import { ApiError } from '../../utils/api-error';
import { PIXEL_ID, type CreatePixelBody, type UpdatePixelBody } from './analytics.schema';

/** What the dashboard sees: never the server token itself, only whether one is set */
function view({ serverToken, ...p }: TrackingPixel) {
  return { ...p, hasServerToken: Boolean(serverToken) };
}

/** Read on every store page: kept a few seconds instead of hitting the database each time */
const CACHE_MS = 30_000;
let cached: { value: TrackingPixel[]; at: number } | null = null;

async function activePixels() {
  if (cached && Date.now() - cached.at < CACHE_MS) return cached.value;
  const value = await prisma.trackingPixel.findMany({
    where: { isActive: true },
    orderBy: { createdAt: 'asc' },
  });
  cached = { value, at: Date.now() };
  return value;
}

export async function list() {
  const items = await prisma.trackingPixel.findMany({ orderBy: { createdAt: 'asc' } });
  return { items: items.map(view) };
}

export async function create(body: CreatePixelBody) {
  const pixel = await prisma.trackingPixel.create({
    data: {
      ...body,
      paths: body.scope === 'ALL' ? [] : body.paths,
      conversionLabel: body.platform === 'GOOGLE_ADS' ? (body.conversionLabel ?? null) : null,
      serverToken: body.serverToken ? sealCode(body.serverToken) : null,
    },
  });
  cached = null;
  return view(pixel);
}

export async function update(id: string, body: UpdatePixelBody) {
  const now = await prisma.trackingPixel.findUnique({
    where: { id },
    select: { platform: true, pixelId: true, scope: true, paths: true },
  });
  if (!now) throw ApiError.notFound('Pixel not found');
  const { serverToken, ...rest } = body;
  // The pixel as it will be: a change of one field is checked against the ones already saved
  const next = { ...now, ...rest };
  if (!PIXEL_ID[next.platform]!.test(next.pixelId))
    throw ApiError.badRequest(`Not a valid ${next.platform} id`);
  if (next.scope === 'PAGES' && next.paths.length === 0)
    throw ApiError.badRequest('Choose at least one page');
  const moved = next.platform !== now.platform;
  const pixel = await prisma.trackingPixel.update({
    where: { id },
    data: {
      ...rest,
      ...(next.scope === 'ALL' && { paths: [] }),
      ...(next.platform !== 'GOOGLE_ADS' && { conversionLabel: null }),
      // Left out keeps the token; null clears it. Another platform never gets the old one's token
      ...((serverToken !== undefined || moved) && {
        serverToken: serverToken ? sealCode(serverToken) : null,
      }),
    },
  });
  cached = null;
  return view(pixel);
}

export async function remove(id: string) {
  const { count } = await prisma.trackingPixel.deleteMany({ where: { id } });
  if (count === 0) throw ApiError.notFound('Pixel not found');
  cached = null;
}

/** For the store: the active pixels and where they run. No tokens, no test codes */
export async function forStore() {
  const pixels = await activePixels();
  return {
    pixels: pixels.map((p) => ({
      id: p.id,
      platform: p.platform,
      pixelId: p.pixelId,
      conversionLabel: p.conversionLabel,
      scope: p.scope,
      paths: p.paths,
    })),
  };
}

/** Does a pixel run on this store path ("/top-ups/pubg-mobile")? A trailing * matches the rest of the path */
export function runsOn(pixel: Pick<TrackingPixel, 'scope' | 'paths'>, path: string) {
  if (pixel.scope === 'ALL') return true;
  // Rules written for /products/… keep working: each product had that address before its kind's page
  const slug = path.match(/^\/(?:top-ups|gift-cards|gift-games)\/([^/]+)$/)?.[1];
  const paths = slug ? [path, `/products/${slug}`] : [path];
  return pixel.paths.some((p) =>
    paths.some((at) => (p.endsWith('*') ? at.startsWith(p.slice(0, -1)) : at === p)),
  );
}

/** Pixels that send purchases from the server: active, with a token that still opens */
export async function serverPixels() {
  const pixels = await activePixels();
  return pixels.flatMap((p) => {
    if (!p.serverToken || !['META', 'TIKTOK', 'GA4'].includes(p.platform)) return [];
    const token = openSealed(p.serverToken);
    return token ? [{ ...p, token }] : [];
  });
}
