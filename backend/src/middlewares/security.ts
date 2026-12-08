import type { RequestHandler } from 'express';

/** API responses carry personal data and tokens: browsers and proxies must not cache them. */
export const noStore: RequestHandler = (_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  next();
};
