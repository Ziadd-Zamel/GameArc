import { recordActivity } from '../../lib/activity';
import express, { type Request, type Response, Router } from 'express';
import { logger } from '../../lib/logger';
import { parseWebhook, signatureValid } from './daffaa';
import { confirmPayment } from './payments.service';

/**
 * Daffaa's webhook. Mounted before the JSON parser: the signature is checked over the exact bytes sent.
 * Anyone can call this URL, so nothing happens unless the body is signed with our store key, and even then
 * only an order whose invoice Daffaa made for us can move (see confirmPayment).
 */
export const paymentWebhookRoutes = Router();

paymentWebhookRoutes.post(
  '/daffaa/webhook',
  express.raw({ type: '*/*', limit: '32kb' }),
  async (req: Request, res: Response) => {
    const raw = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
    if (!signatureValid(raw, req.get('x-daffaa-signature'))) {
      logger.warn({ ip: req.ip }, 'Daffaa webhook with a bad signature');
      recordActivity({
        area: 'PAYMENT',
        action: 'payment.bad_signature',
        level: 'WARNING',
        message: `Refused a payment webhook with a wrong signature (from ${req.ip})`,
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
      await confirmPayment(parseWebhook(body), 'webhook');
      res.json({ ok: true });
    } catch (err) {
      // Not 200: Daffaa sends it again (30s, 2m, 10m, 30m), and the status check backs that up
      logger.error({ err }, 'Daffaa webhook failed');
      res.status(500).json({ ok: false });
    }
  },
);
