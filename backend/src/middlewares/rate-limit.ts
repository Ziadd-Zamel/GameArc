import rateLimit, { type Options } from 'express-rate-limit';
import { isStoreServerRead } from './security';

/**
 * In-memory store: counts are per process. With CLUSTER_WORKERS > 1 or several
 * containers, switch to a shared store (e.g. rate-limit-redis) so limits stay accurate.
 */
const base: Partial<Options> = {
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: { message: 'Too many requests, try again later' } },
};

/** Whole API: generous, stops floods. The store's own cached catalog reads are not a shopper (security.ts) */
export const apiLimiter = rateLimit({
  ...base,
  windowMs: 60 * 1000,
  limit: 300,
  // Visitor events have their own limits: on a shared mobile IP they must never use up a buyer's allowance
  skip: (req) => isStoreServerRead(req) || (req.method === 'POST' && req.path === '/store/events'),
});

/** All /auth routes. */
export const authLimiter = rateLimit({ ...base, windowMs: 15 * 60 * 1000, limit: 50 });

/** Login: only failed attempts count, so real users are not locked out. */
export const loginLimiter = rateLimit({
  ...base,
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
});

/**
 * Sign-ups: per IP, only accounts actually made count (a typo or a used email doesn't).
 * Not lower: Egyptian mobile networks put many people behind one IP.
 */
export const registerLimiter = rateLimit({
  ...base,
  windowMs: 60 * 60 * 1000,
  limit: 10,
  skipFailedRequests: true,
});

/** Emails (forgot password): stops abuse of our SMTP. */
export const emailLimiter = rateLimit({ ...base, windowMs: 60 * 60 * 1000, limit: 5 });

/** SMS codes: per IP. Each SMS costs money (the per-phone and daily limits are in otp.service) */
export const otpLimiter = rateLimit({ ...base, windowMs: 60 * 60 * 1000, limit: 10 });

/** Placing orders: per IP, stops bots filling the orders table. */
export const orderLimiter = rateLimit({ ...base, windowMs: 60 * 1000, limit: 10 });

/**
 * Discount codes: per IP, only wrong ones count, so nobody can find codes by trying many. The checkout asks for the price
 * often: a code that works, or none, costs nothing here.
 */
export const couponLimiter = rateLimit({
  ...base,
  windowMs: 15 * 60 * 1000,
  limit: 30,
  skip: (req) => typeof req.body?.couponCode !== 'string',
  skipSuccessfulRequests: true,
  requestWasSuccessful: (_req, res) => res.statusCode < 400 && !res.locals.wrongCoupon,
});

/** Player ID checks call the providers, whose quotas we share. Per IP: a burst, then an hourly cap */
export const providerLookupLimiter = rateLimit({ ...base, windowMs: 60 * 1000, limit: 20 });
export const providerLookupHourlyLimiter = rateLimit({ ...base, windowMs: 60 * 60 * 1000, limit: 100 });

/** Emailed codes (verification, recovery): per IP. The per-account limits are in email-codes.service */
export const emailCodeLimiter = rateLimit({ ...base, windowMs: 60 * 60 * 1000, limit: 10 });

/** Typing emailed codes: per IP, only wrong ones count (each code also allows only a few tries) */
export const codeCheckLimiter = rateLimit({
  ...base,
  windowMs: 15 * 60 * 1000,
  limit: 20,
  skipSuccessfulRequests: true,
});

/**
 * Login, per email: only failed attempts count. Stops guessing one account's password from many IPs, which the
 * per-IP loginLimiter can't see. Higher than the IP limit so a stranger can't easily lock someone out.
 * Each login has its own count: wrong tries on the public store login never lock staff out of the dashboard.
 */
const perEmailLimiter = () =>
  rateLimit({
    ...base,
    windowMs: 15 * 60 * 1000,
    limit: 20,
    skipSuccessfulRequests: true,
    skip: (req) => typeof req.body?.email !== 'string',
    keyGenerator: (req) => `email:${String(req.body.email).trim().toLowerCase().slice(0, 254)}`,
  });
export const loginEmailLimiter = perEmailLimiter();
export const adminLoginEmailLimiter = perEmailLimiter();

/**
 * Anonymous visitor events from the store (POST /store/events): per shopper IP (the store's server forwards it).
 * The store batches events, so a real shopper sends a few requests a minute; floods are cut off
 */
export const eventsLimiter = rateLimit({ ...base, windowMs: 60 * 1000, limit: 60 });
/** And per day, so no one can fill the table (generous: mobile networks share IPs) */
export const eventsDailyLimiter = rateLimit({ ...base, windowMs: 24 * 60 * 60 * 1000, limit: 5000 });
