import express, { type Request, type Response, Router } from 'express';
import { recordActivity } from '../../lib/activity';
import { logger } from '../../lib/logger';
import { just2payConfigured, just2paySignatureValid, parseEvent } from './just2pay';
import { followEvent, saveEvent } from './just2pay.service';

/**
 * Just2Pay's webhook. Mounted before the JSON parser: the signature is checked over the exact bytes sent. A verified
 * event is saved, then acknowledged, then followed: what became of the payment is read from Just2Pay's API, and an
 * event that can't be followed yet is retried by the check (it waits 10 seconds at most for our answer).
 */
export const just2payWebhook = Router();

/** Anyone can send a wrong signature: one row a minute, so nobody can fill the activity log */
const BAD_SIGNATURE_LOG_MS = 60_000;
let badSignatureLoggedAt = 0;

just2payWebhook.post(
  '/just2pay',
  express.raw({ type: '*/*', limit: '64kb' }),
  async (req: Request, res: Response) => {
    if (!just2payConfigured()) {
      res.sendStatus(404);
      return;
    }
    const raw = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
    if (!just2paySignatureValid(raw, req.get('just2pay-signature'))) {
      logger.warn({ ip: req.ip }, 'Just2Pay webhook with a bad signature');
      if (Date.now() - badSignatureLoggedAt > BAD_SIGNATURE_LOG_MS) {
        badSignatureLoggedAt = Date.now();
        recordActivity({
          area: 'PAYMENT',
          action: 'payment.bad_signature',
          level: 'WARNING',
          message: `Refused a Just2Pay webhook with a wrong or stale signature (from ${req.ip})`,
        });
      }
      res.status(401).json({ received: false });
      return;
    }
    let event: ReturnType<typeof parseEvent> = null;
    try {
      event = parseEvent(JSON.parse(raw.toString('utf8')));
    } catch {
      // Answered below
    }
    if (!event) {
      res.status(400).json({ received: false });
      return;
    }
    // A failure here answers 500, and Just2Pay sends it again
    const saved = await saveEvent(event);
    res.json({ received: true });
    if (saved)
      await followEvent(saved).catch((err: unknown) =>
        logger.warn({ err: (err as Error).message }, 'Just2Pay event saved, checked again soon'),
      );
  },
);
