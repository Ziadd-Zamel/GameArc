import { randomUUID } from 'node:crypto';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import { pinoHttp } from 'pino-http';
import { corsOrigins, env, isProd, useR2 } from './config/env';
import { logger } from './lib/logger';
import { apiLimiter } from './middlewares/rate-limit';
import { noStore, storeClientIp } from './middlewares/security';
import { errorHandler, notFound } from './middlewares/error-handler';
import healthRoutes from './modules/health/health.routes';
import docsRoutes from './docs/docs.routes';
import { UPLOAD_ROOT, UPLOAD_URL_PREFIX } from './modules/uploads/uploads.service';
import { paymentWebhookRoutes } from './modules/payments/payments.routes';
import { just2payWebhook } from './modules/payments/just2pay.webhook';
import { g2bulkWebhook } from './modules/providers/g2bulk.webhook';
import apiRoutes from './routes';

const REQUEST_ID = /^[\w-]{1,64}$/;

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.set('trust proxy', env.TRUST_PROXY);
  app.set('query parser', 'simple'); // no nested objects in query strings (blocks query injection)
  app.use(storeClientIp);

  app.use(
    pinoHttp({
      logger,
      genReqId: (req, res) => {
        const incoming = req.headers['x-request-id'];
        const id = typeof incoming === 'string' && REQUEST_ID.test(incoming) ? incoming : randomUUID();
        res.setHeader('X-Request-Id', id);
        return id;
      },
      autoLogging: { ignore: (req) => req.url?.startsWith('/health') ?? false },
    }),
  );

  // Security headers + CORS allow-list
  app.use(helmet());
  app.use(
    cors({
      origin: corsOrigins.includes('*') ? '*' : corsOrigins,
      methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE'],
      maxAge: 600, // cache preflight for 10 minutes
    }),
  );

  app.use(compression());
  // Payment webhooks read their raw body (signature check), so they come before the JSON parser
  app.use('/api/v1/payments', noStore, paymentWebhookRoutes);
  app.use('/api/v1/webhooks', noStore, g2bulkWebhook, just2payWebhook);
  app.use(express.json({ limit: '100kb' })); // small limit: blocks large-payload DoS

  // Uploaded images on local disk, only while Cloudflare R2 isn't set up (development): with R2 they are served
  // from the bucket's public domain. Names are random and never reused, so they can be cached for good. The
  // dashboard and the store load them from another origin, which helmet's same-origin resource policy would block
  if (!useR2) {
    app.use(
      UPLOAD_URL_PREFIX,
      express.static(UPLOAD_ROOT, {
        index: false,
        dotfiles: 'deny',
        fallthrough: false,
        immutable: true,
        maxAge: '365d',
        setHeaders: (res) => res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin'),
      }),
    );
  }

  app.use('/health', healthRoutes);
  if (!isProd) app.use('/docs', docsRoutes);
  app.use('/api/v1', noStore, apiLimiter, apiRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
