import pino from 'pino';
import { env } from '../config/env';

export const logger = pino({
  level: env.LOG_LEVEL,
  // Never log secrets
  redact: {
    paths: [
      'req.headers.authorization',
      'req.headers.cookie',
      'req.headers["x-store-key"]',
      'req.headers["x-cashly-signature"]',
      'req.headers["just2pay-signature"]',
      'res.headers["set-cookie"]',
      '*.password',
      '*.currentPassword',
      '*.newPassword',
      '*.token',
      '*.refreshToken',
      '*.accessToken',
      // Sign-up codes (SMS and emailed), as typed in a request body
      '*.otp',
      '*.emailCode',
      '*.apiKey',
      '*.api_key',
      '*.sign',
      '*["X-API-Key"]',
      '*["X-Access-Token"]',
      '*.Authorization',
      // Game account passwords for login top-ups, wherever checkout fields are logged
      '*.PASSWORD',
      '*.fields.PASSWORD',
      '*.checkoutData.PASSWORD',
      // Ad platform server tokens (tracking pixels)
      '*.serverToken',
    ],
    censor: '[REDACTED]',
  },
  // Readable logs in development only (production and tests write plain JSON)
  ...(env.NODE_ENV === 'development'
    ? { transport: { target: 'pino-pretty', options: { colorize: true, translateTime: 'SYS:HH:MM:ss' } } }
    : {}),
});
