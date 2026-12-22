import { createHash, timingSafeEqual } from 'node:crypto';
import { isIP } from 'node:net';
import type { Request, RequestHandler } from 'express';
import { env } from '../config/env';
import { ApiError } from '../utils/api-error';

/** API responses carry personal data and tokens: browsers and proxies must not cache them. */
export const noStore: RequestHandler = (_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  next();
};

/**
 * Public catalog reads (no sign-in, nothing personal): browsers may keep them 30 s and a CDN 60 s, then serve
 * the old copy for 5 minutes while it fetches a new one. Store edits show within about a minute.
 */
export const publicCache: RequestHandler = (req, res, next) => {
  if (req.method === 'GET') {
    res.setHeader('Cache-Control', 'public, max-age=30, s-maxage=60, stale-while-revalidate=300');
  }
  next();
};

const storeKeyHash = env.STORE_SERVER_KEY ? createHash('sha256').update(env.STORE_SERVER_KEY).digest() : null;

/** Requests the store's own server sent for itself (the key, no shopper IP): its cached catalog reads */
const storeServerRequests = new WeakSet<Request>();

/**
 * The store's cached catalog reads are shared by every shopper, so they carry no shopper IP. Counted per IP they
 * would all fall on the store's one IP, and a cold cache (a deploy, a crawler) could pass the general limit and fail
 * pages for everyone. Only reads (GET) skip it: anything a shopper sends carries their IP and is counted as theirs.
 */
/** Requests with the store's key, a shopper's IP or not */
const fromStore = new WeakSet<Request>();

/** Only the store's own server (when the key is set: always in production). The browser never calls these */
export const storeOnly: RequestHandler = (req, _res, next) => {
  next(storeKeyHash && !fromStore.has(req) ? ApiError.forbidden() : undefined);
};

export const isStoreServerRead = (req: Request) => req.method === 'GET' && storeServerRequests.has(req);

/**
 * The store calls the API from its own server, so req.ip is the store's for every shopper and all of them would
 * share one count in the rate limits (anyone could lock out login for everyone). The store sends the shopper's IP
 * in X-Client-IP with the shared STORE_SERVER_KEY in X-Store-Key; only then is that IP used as req.ip. Without the
 * key the header is ignored, so a client can't pick its own IP. Hashes make the comparison constant-time.
 */
export const storeClientIp: RequestHandler = (req, _res, next) => {
  const key = req.headers['x-store-key'];
  const ip = req.headers['x-client-ip'];
  if (
    storeKeyHash &&
    typeof key === 'string' &&
    timingSafeEqual(createHash('sha256').update(key).digest(), storeKeyHash)
  ) {
    fromStore.add(req);
    if (typeof ip === 'string' && isIP(ip)) {
      Object.defineProperty(req, 'ip', { value: ip, configurable: true, enumerable: true });
    } else if (ip === undefined) {
      storeServerRequests.add(req);
    }
  }
  next();
};
