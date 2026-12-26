import { createHash } from 'node:crypto';
import { Prisma } from '@prisma/client';
import { env } from '../../config/env';
import { logger } from '../../lib/logger';
import { prisma } from '../../lib/prisma';
import { productPath } from '../../utils/product-path';
import { trackingContext, type TrackingContext } from './analytics.schema';
import { runsOn, serverPixels } from './pixels.service';

const sha256 = (v: string) => createHash('sha256').update(v).digest('hex');
/** Meta and TikTok match hashed, normalised data: lower-case email, phone as digits with the country code */
const hashEmail = (email: string | null) => (email ? sha256(email.trim().toLowerCase()) : undefined);
const hashPhone = (phone: string | null) => {
  const digits = phone?.replace(/\D/g, '');
  if (!digits) return undefined;
  return sha256(digits.startsWith('0') ? `20${digits.slice(1)}` : digits);
};

const SEND_TIMEOUT_MS = 8_000;
const LOOKBACK_MS = 3 * 24 * 60 * 60 * 1000;

type PaidOrder = Awaited<ReturnType<typeof loadOrders>>[number];

function loadOrders(ids?: string[]) {
  return prisma.order.findMany({
    where: {
      paidAt: { not: null, gte: new Date(Date.now() - LOOKBACK_MS) },
      trackedAt: null,
      ...(ids && { id: { in: ids } }),
    },
    orderBy: { paidAt: 'asc' },
    take: 50,
    select: {
      id: true,
      number: true,
      userId: true,
      productId: true,
      packageId: true,
      productNameEn: true,
      packageNameEn: true,
      quantity: true,
      unitPrice: true,
      totalPrice: true,
      currency: true,
      isTest: true,
      paidAt: true,
      tracking: true,
      product: { select: { slug: true, kind: true } },
      user: { select: { email: true, phone: true } },
    },
  });
}

/**
 * Paid orders not reported yet: each is claimed once (trackedAt, one conditional update), recorded as a PURCHASE
 * in the visitor analytics, and sent to the ad platforms from the server. Runs in the fulfilment loop, so every
 * way an order gets paid (Cashly webhook or check, guest checkout, marked paid by hand, test mode) is covered.
 * Safe to run in parallel and to repeat.
 */
export async function reportPaidOrders(ids?: string[]) {
  const orders = await loadOrders(ids);
  if (orders.length === 0) return;
  // Claimed and recorded together: a crash in between can't lose the sale from the reports
  const claimed = await prisma.$transaction(async (tx) => {
    const rows = await tx.$queryRaw<{ id: string }[]>`
      UPDATE orders SET "trackedAt" = ${new Date()}, tracking = ${visitOnly}
      WHERE id = ANY(${orders.map((o) => o.id)}) AND "trackedAt" IS NULL
      RETURNING id`;
    const won = new Set(rows.map((r) => r.id));
    // Test orders are no sales: out of the visitor reports too, as in the dashboard's overview
    const mine = orders.filter((o) => won.has(o.id) && !o.isTest);
    if (mine.length > 0) await tx.visitorEvent.createMany({ data: mine.map(purchaseEvent) });
    return mine;
  });
  if (claimed.length === 0) return;

  const pixels = await serverPixels();
  if (pixels.length === 0) return;
  await Promise.all(
    claimed.flatMap((o) => {
      const t = readTracking(o.tracking);
      // Only orders the store marked for ad measurement are sent to the ad platforms
      if (!t.adConsent) return [];
      const path = o.product ? productPath(o.product.kind, o.product.slug) : '/';
      return pixels.filter((p) => runsOn(p, path)).map((p) => send(p, o, t));
    }),
  );
}

/** What stays on the order once reported: the visit. The IP, browser and ad click ids have done their job */
const visitOnly = Prisma.sql`CASE WHEN tracking IS NULL THEN NULL ELSE jsonb_strip_nulls(jsonb_build_object(
  'visitorId', tracking->'visitorId', 'sessionId', tracking->'sessionId')) END`;

/** Orders never paid within a week: their IP, browser and click ids go too (hourly, from the fulfilment loop) */
export async function forgetOldTracking() {
  await prisma.$executeRaw`
    UPDATE orders SET tracking = ${visitOnly}
    WHERE "trackedAt" IS NULL AND tracking->'adConsent' IS NOT NULL
      AND "createdAt" < ${new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)}`;
}

function purchaseEvent(o: PaidOrder) {
  const t = readTracking(o.tracking);
  return {
    type: 'PURCHASE' as const,
    visitorId: t.visitorId ?? `u_${o.userId.replace(/-/g, '').slice(0, 30)}`,
    sessionId: t.sessionId ?? `o_${o.id.replace(/-/g, '').slice(0, 30)}`,
    path: o.product ? productPath(o.product.kind, o.product.slug) : '/orders',
    productId: o.productId,
    packageId: o.packageId,
    orderId: o.id,
    value: o.totalPrice,
    userId: o.userId,
    createdAt: o.paidAt ?? new Date(),
  };
}

function readTracking(raw: unknown): TrackingContext {
  const parsed = trackingContext.safeParse(raw ?? {});
  return parsed.success ? parsed.data : {};
}

type ServerPixel = Awaited<ReturnType<typeof serverPixels>>[number];

async function send(p: ServerPixel, o: PaidOrder, t: ReturnType<typeof readTracking>) {
  // The browser fires the same purchase with this id: each platform counts it once
  const eventId = `order_${o.number}`;
  const value = Number(o.totalPrice);
  const pageUrl = t.pageUrl ?? `${env.APP_URL}/ar/orders/${o.id}`;
  const time = Math.floor((o.paidAt ?? new Date()).getTime() / 1000);
  let url: string;
  let init: RequestInit;
  if (p.platform === 'META') {
    url = `https://graph.facebook.com/v21.0/${p.pixelId}/events`;
    init = {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${p.token}` },
      body: JSON.stringify({
        data: [
          {
            event_name: 'Purchase',
            event_time: time,
            event_id: eventId,
            action_source: 'website',
            event_source_url: pageUrl,
            user_data: {
              em: hashEmail(o.user.email),
              ph: hashPhone(o.user.phone),
              external_id: sha256(o.userId),
              fbp: t.fbp,
              fbc: t.fbc,
              client_user_agent: t.userAgent,
              client_ip_address: t.ip,
            },
            custom_data: {
              currency: o.currency,
              value,
              order_id: String(o.number),
              content_type: 'product',
              content_ids: [o.productId ?? o.id],
              contents: [{ id: o.productId ?? o.id, quantity: o.quantity, item_price: Number(o.unitPrice) }],
            },
          },
        ],
        ...(p.testEventCode && { test_event_code: p.testEventCode }),
      }),
    };
  } else if (p.platform === 'TIKTOK') {
    url = 'https://business-api.tiktok.com/open_api/v1.3/event/track/';
    init = {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Access-Token': p.token },
      body: JSON.stringify({
        event_source: 'web',
        event_source_id: p.pixelId,
        ...(p.testEventCode && { test_event_code: p.testEventCode }),
        data: [
          {
            event: 'CompletePayment',
            event_time: time,
            event_id: eventId,
            user: {
              email: hashEmail(o.user.email),
              phone: hashPhone(o.user.phone),
              external_id: sha256(o.userId),
              ttp: t.ttp,
              ttclid: t.ttclid,
              user_agent: t.userAgent,
              ip: t.ip,
            },
            page: { url: pageUrl },
            properties: {
              currency: o.currency,
              value,
              order_id: String(o.number),
              content_type: 'product',
              contents: [
                {
                  content_id: o.productId ?? o.id,
                  content_name: `${o.productNameEn} – ${o.packageNameEn}`,
                  quantity: o.quantity,
                  price: Number(o.unitPrice),
                },
              ],
            },
          },
        ],
      }),
    };
  } else {
    // GA4 Measurement Protocol: the GA client id ties it to the visit; without one, the visitor id stands in
    url = `https://www.google-analytics.com/mp/collect?measurement_id=${encodeURIComponent(p.pixelId)}&api_secret=${encodeURIComponent(p.token)}`;
    init = {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        client_id: t.gaClientId ?? t.visitorId ?? o.userId,
        user_id: o.userId,
        events: [
          {
            name: 'purchase',
            params: {
              transaction_id: String(o.number),
              value,
              currency: o.currency,
              items: [
                {
                  item_id: o.productId ?? o.id,
                  item_name: o.productNameEn,
                  item_variant: o.packageNameEn,
                  price: Number(o.unitPrice),
                  quantity: o.quantity,
                },
              ],
            },
          },
        ],
      }),
    };
  }
  try {
    const res = await fetch(url, { ...init, signal: AbortSignal.timeout(SEND_TIMEOUT_MS) });
    if (!res.ok) {
      // Only the status: the answer can echo the request, and the request carries hashed customer data
      logger.warn(
        { platform: p.platform, pixel: p.name, status: res.status, order: o.number },
        'Purchase not accepted by the ad platform',
      );
    }
  } catch (err) {
    logger.warn(
      { platform: p.platform, pixel: p.name, order: o.number, err: (err as Error).message },
      'Purchase not sent to the ad platform',
    );
  }
}
