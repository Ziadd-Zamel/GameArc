import pino from 'pino';
import { env } from '../config/env';

export const logger = pino({
  level: env.LOG_LEVEL,
  // Never log secrets
  redact: {
    paths: [
      'req.headers.authorization',
      'req.headers.cookie',
      'res.headers["set-cookie"]',
      '*.password',
      '*.currentPassword',
      '*.newPassword',
      '*.token',
      '*.refreshToken',
      '*.accessToken',
      // SMS sign-up codes (emailed codes are never logged: the mailer never logs a body)
      '*.otp',
      '*.apiKey',
      '*.api_key',
      '*.sign',
      '*["X-API-Key"]',
      '*["X-Access-Token"]',
      '*.Authorization',
    ],
    censor: '[REDACTED]',
  },
  // Readable logs in development only (production and tests write plain JSON)
  ...(env.NODE_ENV === 'development'
    ? { transport: { target: 'pino-pretty', options: { colorize: true, translateTime: 'SYS:HH:MM:ss' } } }
    : {}),
});
