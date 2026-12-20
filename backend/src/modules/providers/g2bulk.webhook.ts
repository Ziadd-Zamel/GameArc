import { createHmac, timingSafeEqual } from 'node:crypto';
import express, { Router } from 'express';
import { z } from 'zod';
import { env } from '../../config/env';
import { prisma } from '../../lib/prisma';

const eventSchema = z.object({
  event_id: z.string().min(1).max(200),
  // Unknown events and test pings are acknowledged, or G2Bulk retries them for three days
  event: z.string().max(60),
  order_id: z.number().int().positive().safe().optional(),
  order_uid: z
    .string()
    .regex(/^(?:ORD|TOP)[a-z0-9]+$/i)
    .optional(),
});
const replayWindowMs = 5 * 60_000;
const handled = new Map<string, number>();

function validSignature(body: Buffer, eventId: string, timestamp: string, signatures: string) {
  const secret = /^whsec_([a-z0-9+/]+=*)$/i.exec(env.G2BULK_WEBHOOK_SECRET ?? '')?.[1];
  if (!secret || !/^[a-z0-9_-]{1,200}$/i.test(eventId) || !/^\d{1,12}$/.test(timestamp)) return false;
  if (Math.abs(Date.now() - Number(timestamp) * 1000) > replayWindowMs) return false;
  const key = Buffer.from(secret, 'base64');
  if (!key.length) return false;
  const expected = createHmac('sha256', key).update(`${eventId}.${timestamp}.`).update(body).digest();
  return signatures.split(/\s+/).some((signature) => {
    if (!signature.startsWith('v1,')) return false;
    const candidate = Buffer.from(signature.slice(3), 'base64');
    return candidate.length === expected.length && timingSafeEqual(candidate, expected);
  });
}

export const g2bulkWebhook = Router();
g2bulkWebhook.post('/g2bulk', express.raw({ type: '*/*', limit: '32kb' }), async (req, res) => {
  const id = req.get('webhook-id') ?? '';
  const timestamp = req.get('webhook-timestamp') ?? '';
  const signature = req.get('webhook-signature') ?? '';
  if (!Buffer.isBuffer(req.body) || !validSignature(req.body, id, timestamp, signature)) {
    res.sendStatus(401);
    return;
  }
  let payload: unknown;
  try {
    payload = JSON.parse(req.body.toString('utf8'));
  } catch {
    res.sendStatus(400);
    return;
  }
  const event = eventSchema.safeParse(payload);
  if (!event.success) {
    res.sendStatus(400);
    return;
  }
  const kind = /^(order|topup)\./.exec(event.data.event)?.[1];
  if (!kind || event.data.order_id === undefined) {
    res.sendStatus(204);
    return;
  }
  const now = Date.now();
  for (const [key, expires] of handled) if (expires < now) handled.delete(key);
  if (handled.has(id)) {
    res.sendStatus(204);
    return;
  }
  // A notification only wakes the authenticated poller. It cannot change order status or deliver a code.
  const isTopup = kind === 'topup';
  await prisma.orderAttempt.updateMany({
    where: {
      provider: { slug: 'g2bulk' },
      status: { in: ['PROCESSING', 'UNKNOWN'] },
      ...(isTopup ? { topupId: { not: null } } : { giftCardId: { not: null } }),
      providerOrderId: {
        in: [String(event.data.order_id), ...(event.data.order_uid ? [event.data.order_uid] : [])],
      },
    },
    data: { checkedAt: null },
  });
  if (handled.size < 10_000) handled.set(id, now + replayWindowMs);
  res.sendStatus(204);
});
