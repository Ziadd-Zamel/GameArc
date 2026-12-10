import { recordActivity } from '../../lib/activity';
import express, { type Request, type Response, Router } from 'express';
import { logger } from '../../lib/logger';
import { parseWebhook, signatureValid } from './cashly';
import { confirmPayment } from './payments.service';

/**
 * Cashly's webhook. Mounted before the JSON parser: the signature is checked over the exact bytes sent.
 * Anyone can call this URL, so nothing happens unless the body is signed with our webhook secret in the last
 * 5 minutes, and even then only an order or checkout whose payment page Cashly made for us can move
 * (see confirmPayment).
 */
export const paymentWebhookRoutes = Router();

paymentWebhookRoutes.post(
  '/cashly/webhook',
  express.raw({ type: '*/*', limit: '32kb' }),
  async (req: Request, res: Response) => {
    const raw = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
    if (!signatureValid(raw, req.get('x-cashly-signature'))) {
      logger.warn({ ip: req.ip }, 'Cashly webhook with a bad signature');
      recordActivity({
        area: 'PAYMENT',
        action: 'payment.bad_signature',
        level: 'WARNING',
        message: `Refused a payment webhook with a wrong or stale signature (from ${req.ip})`,
      });
      res.status(401).json({ ok: false });
      return;
    }
    let body: unknown;
    try {
      body = JSON.parse(raw.toString('utf8'));
    } catch {
      res.status(400).json({ ok: false });
      return;
    }
    try {
      await confirmPayment(parseWebhook(body, req.get('x-cashly-event')), 'webhook');
      res.json({ received: true });
    } catch (err) {
      // Not 2xx: Cashly sends it again (1m, 5m, 15m, 1h, 6h), and the status check backs that up
      logger.error({ err }, 'Cashly webhook failed');
      res.status(500).json({ ok: false });
    }
  },
);
