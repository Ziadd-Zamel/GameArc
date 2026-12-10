import { env, isProd } from '../config/env';
import { ApiError } from '../utils/api-error';
import { logger } from './logger';

/** A phone for logs and the activity log: +2010****5678 */
export const maskPhone = (phone: string) =>
  phone.length > 8 ? `${phone.slice(0, 5)}****${phone.slice(-4)}` : '****';

/**
 * Sends one SMS through SMS_PROVIDER. Throws when it couldn't be sent.
 * "log" (development) writes it to this server's log instead; production refuses it (env check and here).
 */
export async function sendSms(to: string, text: string): Promise<void> {
  switch (env.SMS_PROVIDER) {
    case 'off':
      throw new ApiError(503, 'SMS is not set up');
    case 'log':
      if (isProd) throw new ApiError(503, 'SMS is not set up');
      logger.warn({ to: maskPhone(to), from: env.SMS_SENDER_NAME }, `[SMS not sent: log mode] ${text}`);
      return;
  }
}
