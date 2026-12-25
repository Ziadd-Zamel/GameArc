import { recordActivity } from '../../lib/activity';
import express, { type Request, type Response, Router } from 'express';
import { logger } from '../../lib/logger';
import { cashlyMode, parseWebhook, signatureValid } from './cashly';
import { confirmPayment } from './payments.service';

/**
 * Cashly's webhook. Mounted before the JSON parser: the signature is checked over the exact bytes sent.
 * Anyone can call this URL, so nothing happens unless the body is signed with our webhook secret in the last
 * 5 minutes, and even then only an order or checkout whose payment page Cashly made for us can move
 * (see confirmPayment).
 */
export const paymentWebhookRoutes = Router();

/** Anyone can send a wrong signature: one row a minute, so nobody can fill the activity log */
const BAD_SIGNATURE_LOG_MS = 60_000;
let badSignatureLoggedAt = 0;

paymentWebhookRoutes.post(
  '/cashly/webhook',
  express.raw({ type: '*/*', limit: '32kb' }),
  async (req: Request, res: Response) => {
    const raw = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
    if (!signatureValid(raw, req.get('x-cashly-signature'))) {
      logger.warn({ ip: req.ip }, 'Cashly webhook with a bad signature');
      if (Date.now() - badSignatureLoggedAt > BAD_SIGNATURE_LOG_MS) {
        badSignatureLoggedAt = Date.now();
        recordActivity({
          area: 'PAYMENT',
          action: 'payment.bad_signature',
          level: 'WARNING',
          message: `Refused a payment webhook with a wrong or stale signature (from ${req.ip})`,
        });
      }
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
    const event = parseWebhook(body, req.get('x-cashly-event'));
    // Test and live webhooks share one signing secret: the other mode's is acknowledged (so Cashly stops sending
    // it) and changes nothing
    if (event.mode && event.mode !== cashlyMode()) {
      logger.warn({ mode: event.mode }, 'Cashly webhook for the other mode ignored');
      recordActivity({
        area: 'PAYMENT',
        action: 'payment.wrong_mode',
        level: 'WARNING',
        message: `Ignored a Cashly ${event.mode} webhook: this server takes ${cashlyMode()} payments only`,
      });
      res.json({ received: true });
      return;
    }
    try {
      await confirmPayment(event, 'webhook');
      res.json({ received: true });
    } catch (err) {
      // Not 2xx: Cashly sends it again (1m, 5m, 15m, 1h, 6h), and the status check backs that up
      logger.error({ err }, 'Cashly webhook failed');
      res.status(500).json({ ok: false });
    }
  },
);
