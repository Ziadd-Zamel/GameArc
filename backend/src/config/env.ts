import 'dotenv/config';
import { z } from 'zod';

/** Empty strings in .env count as "not set". */
const optionalString = z
  .string()
  .trim()
  .optional()
  .transform((v) => v || undefined);

const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'production']).default('development'),
    PORT: z.coerce.number().int().positive().default(3000),

    /** This API's own public URL, used to build links to uploaded images, e.g. https://api.example.com */
    PUBLIC_URL: optionalString.pipe(z.string().url().optional()),
    /** Folder for uploaded images (category pictures…). In Docker, mount a volume here so they survive redeploys. */
    UPLOAD_DIR: z.string().trim().min(1).default('uploads'),

    /** Frontend URL used to build links in emails (reset password). */
    APP_URL: z.string().url().default('http://localhost:5173'),

    DATABASE_URL: z.string().url(),

    JWT_ACCESS_SECRET: z.string().min(32, 'must be at least 32 characters'),
    JWT_ACCESS_EXPIRES_IN: z
      .string()
      .regex(/^\d+[smhd]$/, 'use a value like 15m, 1h')
      .default('15m'),
    JWT_ISSUER: z.string().default('api'),
    REFRESH_TOKEN_EXPIRES_DAYS: z.coerce.number().int().positive().default(7),
    RESET_PASSWORD_EXPIRES_MINUTES: z.coerce.number().int().positive().default(30),

    /** Comma-separated list of allowed origins. "*" is rejected in production. */
    CORS_ORIGIN: z.string().default('http://localhost:5173'),
    /** Number of reverse proxies in front of the app (0 = none). Wrong values let clients spoof their IP. */
    TRUST_PROXY: z.coerce.number().int().min(0).default(0),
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
    /** Background catalog sync of every active provider, in minutes. 0 turns it off (only "Sync now" syncs). */
    PROVIDER_SYNC_INTERVAL_MINUTES: z.coerce
      .number()
      .int()
      .min(0)
      .max(24 * 60)
      .default(60),
  })
  .superRefine((e, ctx) => {
    if (e.NODE_ENV !== 'production') return;
    if (e.CORS_ORIGIN.split(',').some((o) => o.trim() === '*')) {
      ctx.addIssue({
        code: 'custom',
        path: ['CORS_ORIGIN'],
        message: 'wildcard is not allowed in production',
      });
    }
    if (!e.SMTP_HOST) {
      ctx.addIssue({ code: 'custom', path: ['SMTP_HOST'], message: 'required in production' });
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
/** Base for links to uploaded files: PUBLIC_URL, else this server on localhost */
export const publicUrl = (env.PUBLIC_URL ?? `http://localhost:${env.PORT}`).replace(/\/+$/, '');
