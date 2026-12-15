import 'dotenv/config';
import { z } from 'zod';

/** Empty strings in .env count as "not set". */
const optionalString = z
  .string()
  .trim()
  .optional()
  .transform((v) => v || undefined);

export const envSchema = z
  .object({
    /** test: automated tests only (vitest). Production rules apply only to production */
    NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
    PORT: z.coerce.number().int().positive().default(3000),

    /** This API's own public URL, used to build links to uploaded images, e.g. https://api.example.com */
    PUBLIC_URL: optionalString.pipe(z.string().url().optional()),
    /**
     * Local folder for uploaded images, used only while Cloudflare R2 isn't set up (development).
     * With R2 set, images live in the bucket and nothing is written here.
     */
    UPLOAD_DIR: z.string().trim().min(1).default('uploads'),

    /** Cloudflare R2, where uploaded images are kept. All five are set together, or none. */
    R2_ACCOUNT_ID: optionalString,
    R2_ACCESS_KEY_ID: optionalString,
    R2_SECRET_ACCESS_KEY: optionalString,
    R2_BUCKET: optionalString,
    /** The bucket's public address, e.g. https://images.gamearc.com (a custom domain; r2.dev is for development only) */
    R2_PUBLIC_URL: optionalString.pipe(z.string().url().optional()),
    /**
     * Optional folder in the bucket for this environment, e.g. "dev" when development shares the production
     * bucket. Every upload, image link and delete stays inside it, so that environment can never delete a
     * production image (and uploads never overwrite anything). Empty = the bucket root (production).
     */
    R2_KEY_PREFIX: optionalString.pipe(
      z
        .string()
        .regex(/^[a-z0-9][a-z0-9-]{0,30}$/, 'lowercase letters, digits and dashes only, e.g. dev')
        .optional(),
    ),

    /** The store's address: reset-password links and the payment return page are built on it */
    APP_URL: z
      .string()
      .url()
      .default('http://localhost:3002')
      .transform((u) => u.replace(/\/+$/, '')),

    DATABASE_URL: z.string().url(),

    JWT_ACCESS_SECRET: z.string().min(32, 'must be at least 32 characters'),
    /** Staff (every role but USER): access token lifetime. Kept short: dashboard access is the most powerful */
    JWT_ACCESS_EXPIRES_IN: z
      .string()
      .regex(/^\d+[smhd]$/, 'use a value like 15m, 1h')
      .default('15m'),
    JWT_ISSUER: z.string().default('api'),
    /** Staff: refresh token lifetime in days (each refresh starts it again) */
    REFRESH_TOKEN_EXPIRES_DAYS: z.coerce.number().int().positive().default(7),
    /**
     * Customers (role USER): access token lifetime. Long, so it is safe only because every request also checks
     * the token's session and account in the database (middlewares/auth): blocking or logging out ends it at once
     */
    CUSTOMER_ACCESS_TOKEN_EXPIRES_IN: z
      .string()
      .regex(/^\d+[smhd]$/, 'use a value like 7d')
      .default('7d'),
    /** Customers: refresh token lifetime in days. Every refresh rotates it and starts the days again */
    CUSTOMER_REFRESH_TOKEN_EXPIRES_DAYS: z.coerce.number().int().positive().max(365).default(15),
    /** Emailed 6-digit codes (email verification, account recovery) */
    EMAIL_CODE_EXPIRES_MINUTES: z.coerce.number().int().min(1).max(60).default(10),
    EMAIL_CODE_RESEND_SECONDS: z.coerce.number().int().min(10).max(3600).default(60),
    EMAIL_CODE_MAX_ATTEMPTS: z.coerce.number().int().min(1).max(10).default(5),
    /** Codes one account may be sent per hour, whatever the IP */
    EMAIL_CODE_MAX_SENDS_PER_HOUR: z.coerce.number().int().min(1).max(50).default(5),
    /** Wrong codes an account may type in 24 hours, across all its codes: then it waits a day (stops guessing) */
    EMAIL_CODE_MAX_FAILURES_PER_DAY: z.coerce.number().int().min(1).max(100).default(10),
    RESET_PASSWORD_EXPIRES_MINUTES: z.coerce.number().int().positive().default(30),

    /** Comma-separated list of allowed origins. "*" is rejected in production. */
    CORS_ORIGIN: z.string().default('http://localhost:5173'),
    /** Number of reverse proxies in front of the app (0 = none). Wrong values let clients spoof their IP. */
    TRUST_PROXY: z.coerce.number().int().min(0).default(0),
    /**
     * Shared with the store's server (its STORE_SERVER_KEY). The store calls this API from its own server, so every
     * shopper would share the store's IP in the rate limits; with this key the store passes on the shopper's IP and
     * the API trusts it from the store only. 32+ random characters; required in production.
     */
    STORE_SERVER_KEY: z.string().min(32).optional(),
    /** Worker processes (node:cluster). 1 = single process. In Docker/K8s prefer scaling containers. */
    CLUSTER_WORKERS: z.coerce.number().int().min(1).default(1),

    LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),

    SMTP_HOST: optionalString,
    SMTP_PORT: z.coerce.number().int().positive().default(587),
    SMTP_USER: optionalString,
    SMTP_PASSWORD: optionalString,
    EMAIL_FROM: z.string().default('App <no-reply@example.com>'),

    /** Wholesale provider secrets. A provider without its secret can't sync (the dashboard says so). */
    FOXRELOAD_API_KEY: optionalString,
    FOXRELOAD_DEFAULT_LANGUAGE: z.enum(['en', 'ru']).default('en'),
    FOXRELOAD_DEFAULT_CURRENCY: z.enum(['usd', 'rub']).default('usd'),
    GALAXYLINK_CLIENT_ID: optionalString,
    GALAXYLINK_API_KEY: optionalString,
    GAMESDROP_SHOP_TOKEN: optionalString,
    FAZERCARDS_API_KEY: optionalString,
    /** From the FazerCards panel (Settings → Webhook): signs the order updates it sends us */
    FAZERCARDS_WEBHOOK_SECRET: optionalString,
    /** ReSellCodes key: Dashboard → API (rsc_live_…) */
    RESELLCODES_API_KEY: optionalString,

    /**
     * Cashly: customers pay by e-wallet / InstaPay, confirmed from the payment SMS. Both set = on.
     * Secret key: sk_test_… (sandbox) or sk_live_… (production only). The webhook secret signs Cashly's
     * webhooks, which go to PUBLIC_URL, so Cashly must reach it.
     */
    CASHLY_SECRET_KEY: optionalString,
    CASHLY_WEBHOOK_SECRET: optionalString,
    CASHLY_BASE_URL: z.string().url().default('https://api.cashlyeg.me'),
    /**
     * SMS for sign-up codes. "off": no SMS (the sign-up code setting stays off; fine for production until a provider
     * is chosen). "log" writes each code to this server's log instead of sending it: development only, refused in
     * production. A real provider is added here when one is chosen.
     */
    SMS_PROVIDER: z.enum(['off', 'log']).default('log'),
    /**
     * Encrypts delivered gift-card codes in the database: 32 random bytes, base64url. Required in production.
     * Generate: node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
     * Back it up apart from the database: without it the stored codes can't be read.
     */
    CODES_ENCRYPTION_KEY: z
      .string()
      .trim()
      .refine((v) => Buffer.from(v, 'base64url').length === 32, 'must be 32 bytes, base64url')
      .optional(),
    /**
     * Player ID checks the store asks providers for in one day (Cairo time), for everyone together. The check is
     * public, so this keeps bots from spending the providers' quotas; past it, checks answer "couldn't check".
     */
    PROVIDER_LOOKUP_DAILY_LIMIT: z.coerce.number().int().min(1).max(1_000_000).default(3000),
    /** The registered sender name shown on the SMS (at most 11 letters) */
    SMS_SENDER_NAME: z.string().trim().min(1).max(11).default('GameArc'),
    /** Most SMS the store sends in one day (Cairo time): a cap on the bill if someone abuses sign-up */
    SMS_DAILY_LIMIT: z.coerce.number().int().min(1).max(1_000_000).default(1000),
    /** Background catalog sync of every active provider, in minutes. 0 turns it off (only "Sync now" syncs). */
    PROVIDER_SYNC_INTERVAL_MINUTES: z.coerce
      .number()
      .int()
      .min(0)
      .max(24 * 60)
      .default(6 * 60),
  })
  .superRefine((e, ctx) => {
    const r2 = [
      'R2_ACCOUNT_ID',
      'R2_ACCESS_KEY_ID',
      'R2_SECRET_ACCESS_KEY',
      'R2_BUCKET',
      'R2_PUBLIC_URL',
    ] as const;
    const r2Set = r2.filter((k) => e[k]);
    if (r2Set.length > 0 && r2Set.length < r2.length) {
      for (const k of r2.filter((k) => !e[k])) {
        ctx.addIssue({ code: 'custom', path: [k], message: 'set all R2_* values, or none' });
      }
    }

    if (e.NODE_ENV !== 'production') return;
    if (!e.APP_URL.startsWith('https://')) {
      ctx.addIssue({
        code: 'custom',
        path: ['APP_URL'],
        message: "required in production: the store's https address",
      });
    }
    // Signs every token and keys the code hashes: 256 bits at least, never the example value
    if (e.JWT_ACCESS_SECRET.length < 43 || e.JWT_ACCESS_SECRET.startsWith('change-me')) {
      ctx.addIssue({
        code: 'custom',
        path: ['JWT_ACCESS_SECRET'],
        message:
          'use 32+ random bytes in production (e.g. openssl rand -base64url 48), not the example value',
      });
    }
    if (r2Set.length === 0) {
      ctx.addIssue({
        code: 'custom',
        path: ['R2_BUCKET'],
        message: 'required in production (images are kept in R2)',
      });
    }
    if (e.CORS_ORIGIN.split(',').some((o) => o.trim() === '*')) {
      ctx.addIssue({
        code: 'custom',
        path: ['CORS_ORIGIN'],
        message: 'wildcard is not allowed in production',
      });
    }
    if (!e.STORE_SERVER_KEY) {
      ctx.addIssue({
        code: 'custom',
        path: ['STORE_SERVER_KEY'],
        message: "required in production: without it every shopper shares the store's IP in the rate limits",
      });
    }
    if (!e.CODES_ENCRYPTION_KEY) {
      ctx.addIssue({ code: 'custom', path: ['CODES_ENCRYPTION_KEY'], message: 'required in production' });
    }
    if (e.SMS_PROVIDER === 'log') {
      ctx.addIssue({
        code: 'custom',
        path: ['SMS_PROVIDER'],
        message: 'not allowed in production: use "off" (no SMS) or a real provider',
      });
    }
    if (!e.SMTP_HOST) {
      ctx.addIssue({ code: 'custom', path: ['SMTP_HOST'], message: 'required in production' });
    }
    if (e.CASHLY_SECRET_KEY?.startsWith('sk_test_')) {
      ctx.addIssue({
        code: 'custom',
        path: ['CASHLY_SECRET_KEY'],
        message: 'a sandbox key (sk_test_) is not allowed in production',
      });
    }
  });

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('❌ Invalid environment variables:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;
export const isProd = env.NODE_ENV === 'production';
export const corsOrigins = env.CORS_ORIGIN.split(',').map((o) => o.trim());
/** This API's base URL: PUBLIC_URL, else this server on localhost */
export const publicUrl = (env.PUBLIC_URL ?? `http://localhost:${env.PORT}`).replace(/\/+$/, '');
/** Images are kept in Cloudflare R2 (else on local disk, development only) */
export const useR2 = Boolean(env.R2_BUCKET);
