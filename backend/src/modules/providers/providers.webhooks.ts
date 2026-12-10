import { createHmac, timingSafeEqual } from 'node:crypto';
import express, { type Request, type Response, Router } from 'express';
import { env } from '../../config/env';
import { recordActivity } from '../../lib/activity';
import { logger } from '../../lib/logger';
import { prisma } from '../../lib/prisma';
import { checkProviderOrderNow } from '../orders/orders.fulfillment';

/**
 * Providers telling us one of their orders changed, so a delivery shows up in seconds instead of at the next
 * scheduled check. Mounted before the JSON parser: the signature is checked over the exact bytes sent.
 *
 * The message is only a wake-up call: nothing in it is trusted. We find our order by the provider's order id
 * and ask the provider about it the usual way (GET /orders/{id}), which is where the codes come from anyway.
 * Without a webhook secret set, every call is refused and orders are checked on schedule as before.
 */
export const providerWebhookRoutes = Router();

/** Event ids already handled: FazerCards retries a delivery up to 3 times */
const seen = new Map<string, number>();
const SEEN_FOR_MS = 60 * 60_000;

function firstTime(eventId: string) {
  const now = Date.now();
  for (const [id, at] of seen) if (now - at > SEEN_FOR_MS) seen.delete(id);
  if (seen.has(eventId)) return false;
  seen.set(eventId, now);
  return true;
}

/** `X-Webhook-Signature: sha256=<hex>`, an HMAC-SHA256 of the raw body keyed with our webhook secret */
export function fazercardsSignatureValid(raw: Buffer, header: string | undefined) {
  const secret = env.FAZERCARDS_WEBHOOK_SECRET;
  if (!secret || !header) return false;
  const given = Buffer.from(header.trim().replace(/^sha256=/i, ''), 'utf8');
  const expected = Buffer.from(createHmac('sha256', secret).update(raw).digest('hex'), 'utf8');
  return given.length === expected.length && timingSafeEqual(given, expected);
}

type FazerEvent = { event?: unknown; event_id?: unknown; data?: { order_id?: unknown; status?: unknown } };

providerWebhookRoutes.post(
  '/fazercards',
  express.raw({ type: '*/*', limit: '32kb' }),
  async (req: Request, res: Response) => {
    const raw = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
    if (!fazercardsSignatureValid(raw, req.get('x-webhook-signature'))) {
      logger.warn({ ip: req.ip }, 'FazerCards webhook with a bad signature');
      recordActivity({
        area: 'PROVIDER',
        action: 'provider.webhook_bad_signature',
        level: 'WARNING',
        message: `Refused a FazerCards webhook with a wrong signature (from ${req.ip})`,
        actorId: null,
      });
      res.status(401).json({ ok: false });
      return;
    }

    let body: FazerEvent;
    try {
      body = JSON.parse(raw.toString('utf8')) as FazerEvent;
    } catch {
      res.status(400).json({ ok: false });
      return;
    }
    const event = typeof body.event === 'string' ? body.event : '';
    const eventId = typeof body.event_id === 'string' ? body.event_id : '';
    if (eventId && !firstTime(eventId)) {
      res.json({ ok: true });
      return;
    }

    try {
      if (event === 'webhook.test') {
        recordActivity({
          area: 'PROVIDER',
          action: 'provider.webhook_test',
          message: 'FazerCards test webhook received: webhooks are working',
          actorId: null,
        });
      } else if (event.startsWith('order.')) {
        const providerOrderId = body.data?.order_id;
        if (typeof providerOrderId === 'string' && providerOrderId) {
          const attempts = await prisma.orderAttempt.findMany({
            where: {
              providerOrderId,
              provider: { slug: 'fazercards' },
              status: { in: ['PROCESSING', 'UNKNOWN'] },
            },
            select: { id: true },
          });
          for (const a of attempts) checkProviderOrderNow(a.id);
          logger.info({ event, providerOrderId, matched: attempts.length }, 'FazerCards order webhook');
        }
      }
      // Chat events (manual services) and anything new: acknowledged, nothing to do
      res.json({ ok: true });
    } catch (err) {
      // A 5xx makes FazerCards retry; the scheduled check still runs either way
      if (eventId) seen.delete(eventId);
      logger.error({ err }, 'FazerCards webhook failed');
      res.status(500).json({ ok: false });
    }
  },
);
