import type { RequestHandler } from 'express';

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
