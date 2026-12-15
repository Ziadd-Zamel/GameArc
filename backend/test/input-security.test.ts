import { describe, expect, it } from 'vitest';
import { envSchema } from '../src/config/env';
import { bucketKey, isUploadPath } from '../src/modules/uploads/uploads.service';
import { cleanHtml } from '../src/modules/store-pages/store-pages.service';
import { signedIn } from './helpers/db';
import { http } from './helpers/http';

const UUID = '3f2b8c1e-9a4d-4e6f-8b7a-1c2d3e4f5a6b';

describe('upload path validation', () => {
  it('accepts only paths the upload service makes, in the right folder', () => {
    expect(isUploadPath(`/uploads/products/${UUID}.webp`, 'products')).toBe(true);
    expect(isUploadPath(`/uploads/avatars/${UUID}.png`, 'avatars')).toBe(true);
    expect(isUploadPath(`/uploads/products/${UUID}.webp`, 'avatars')).toBe(false);
  });

  it.each([
    `/uploads/products/../../etc/passwd`,
    `/uploads/products/${UUID}.webp/../../secret`,
    `/uploads/../uploads/products/${UUID}.webp`,
    `/uploads/products/${UUID}.svg`,
    `/uploads/products/${UUID}.html`,
    `/uploads/products/${UUID}.webp?x=1`,
    `https://evil.example/uploads/products/${UUID}.webp`,
    `//evil.example/uploads/products/${UUID}.webp`,
    `/uploads/products/not-a-uuid.webp`,
    `/uploads/products/${UUID}.webp\n`,
    `uploads/products/${UUID}.webp`,
    `/uploads/products\\${UUID}.webp`,
    '',
  ])('refuses %j', (value) => {
    expect(isUploadPath(value, 'products')).toBe(false);
  });

  it('bucket keys stay inside the environment folder (R2_KEY_PREFIX), so dev never reaches production images', () => {
    const stored = `/uploads/products/${UUID}.webp`;
    expect(bucketKey(stored, undefined)).toBe(`products/${UUID}.webp`);
    expect(bucketKey(stored, 'dev')).toBe(`dev/products/${UUID}.webp`);
  });
});

describe('HTML sanitization of store pages', () => {
  it('keeps text formatting', () => {
    expect(cleanHtml('<p dir="rtl" style="text-align: center">مرحبا <strong>بك</strong></p>')).toBe(
      '<p dir="rtl" style="text-align:center">مرحبا <strong>بك</strong></p>',
    );
  });

  it.each([
    ['<script>alert(1)</script><p>x</p>', '<p>x</p>'],
    ['<p onclick="alert(1)">x</p>', '<p>x</p>'],
    ['<img src="x" onerror="alert(1)">', ''],
    ['<a href="javascript:alert(1)">x</a>', 'x'],
    ['<iframe src="https://evil.example"></iframe>', ''],
    ['<style>body{display:none}</style>', ''],
    ['<svg><script>alert(1)</script></svg>', ''],
  ])('removes anything that could run: %s', (input, notExpected) => {
    const out = cleanHtml(input) ?? '';
    expect(out).not.toMatch(/<script|onerror|onclick|javascript:|<iframe|<style|<svg/i);
    if (notExpected === '<p>x</p>') expect(out).toBe('<p>x</p>');
  });

  it('drops styles other than text alignment (no overlays or hidden text)', () => {
    const out = cleanHtml('<p style="position:fixed;top:0;text-align:left;background:url(x)">x</p>');
    expect(out).toBe('<p style="text-align:left">x</p>');
  });

  it('images only from full web addresses; data: and relative sources are removed', () => {
    expect(cleanHtml('<img src="https://cdn.example/a.png" alt="a">')).toBe(
      '<img src="https://cdn.example/a.png" alt="a" />',
    );
    expect(cleanHtml('<img src="data:image/svg+xml;base64,PHN2Zz4=">')).toBeNull();
    expect(cleanHtml('<img src="/local.png">')).toBeNull();
    expect(cleanHtml('<img src="//cdn.example/a.png">')).toBeNull();
  });

  it('links opening a new tab get noopener; other links lose target', () => {
    expect(cleanHtml('<a href="https://x.example" target="_blank">x</a>')).toContain(
      'rel="noopener noreferrer"',
    );
    expect(cleanHtml('<a href="https://x.example" target="_top" rel="opener">x</a>')).not.toMatch(
      /_top|opener"/,
    );
  });

  it('empty input stays empty', () => {
    expect(cleanHtml('')).toBeNull();
    expect(cleanHtml(null)).toBeNull();
  });
});

describe('environment validation', () => {
  /** A complete, valid production environment made only of dummy values */
  const prod = {
    NODE_ENV: 'production',
    DATABASE_URL: 'postgresql://u:p@db.internal:5432/app',
    JWT_ACCESS_SECRET: 'x'.repeat(48),
    APP_URL: 'https://store.example.test',
    CORS_ORIGIN: 'https://admin.example.test',
    CODES_ENCRYPTION_KEY: Buffer.alloc(32, 1).toString('base64url'),
    STORE_SERVER_KEY: 'p'.repeat(32),
    R2_ACCOUNT_ID: 'acc',
    R2_ACCESS_KEY_ID: 'key',
    R2_SECRET_ACCESS_KEY: 'secret',
    R2_BUCKET: 'bucket',
    R2_PUBLIC_URL: 'https://cdn.example.test',
    SMTP_HOST: 'smtp.example.test',
    SMS_PROVIDER: 'off',
  };

  it('the dummy production environment is valid (so the refusals below are for the reason given)', () => {
    const r = envSchema.safeParse(prod);
    expect(r.error?.issues ?? []).toEqual([]);
  });

  it.each([
    ['without CODES_ENCRYPTION_KEY', { CODES_ENCRYPTION_KEY: undefined }],
    ['without STORE_SERVER_KEY', { STORE_SERVER_KEY: undefined }],
    ['with CORS_ORIGIN *', { CORS_ORIGIN: '*' }],
    [
      'without R2 storage',
      {
        R2_ACCOUNT_ID: undefined,
        R2_ACCESS_KEY_ID: undefined,
        R2_SECRET_ACCESS_KEY: undefined,
        R2_BUCKET: undefined,
        R2_PUBLIC_URL: undefined,
      },
    ],
    ['with SMS_PROVIDER=log (codes in logs)', { SMS_PROVIDER: 'log' }],
    ['without SMTP_HOST', { SMTP_HOST: undefined }],
    ['with a Cashly sandbox key', { CASHLY_SECRET_KEY: 'sk_test_abc' }],
    ['with a short JWT secret', { JWT_ACCESS_SECRET: 'short' }],
    ['with a 32-character JWT secret (under 256 bits)', { JWT_ACCESS_SECRET: 'y'.repeat(32) }],
    [
      'with the example JWT secret',
      { JWT_ACCESS_SECRET: 'change-me-to-a-long-random-string-at-least-32-chars-xx' },
    ],
    ['without APP_URL (links would point at localhost)', { APP_URL: undefined }],
    ['with an http APP_URL', { APP_URL: 'http://store.example.test' }],
    ['with an unknown NODE_ENV', { NODE_ENV: 'staging' }],
  ])('production is refused %s', (_name, change) => {
    expect(envSchema.safeParse({ ...prod, ...change }).success).toBe(false);
  });

  it('a partial R2 setup is refused in every environment', () => {
    expect(envSchema.safeParse({ ...prod, NODE_ENV: 'development', R2_BUCKET: undefined }).success).toBe(
      false,
    );
  });

  it.each(['dev', 'dev-2'])('R2_KEY_PREFIX %j is accepted', (prefix) => {
    expect(envSchema.safeParse({ ...prod, R2_KEY_PREFIX: prefix }).success).toBe(true);
  });

  it.each(['../prod', 'dev/', '/dev', 'Dev', 'a b'])('R2_KEY_PREFIX %j is refused', (prefix) => {
    expect(envSchema.safeParse({ ...prod, R2_KEY_PREFIX: prefix }).success).toBe(false);
  });

  it('NODE_ENV=test is accepted', () => {
    expect(envSchema.safeParse({ ...prod, NODE_ENV: 'test' }).success).toBe(true);
  });
});

describe('invalid requests', () => {
  it('malformed JSON is a 400, without a stack trace', async () => {
    const res = await http('post', '/api/v1/auth/login')
      .set('Content-Type', 'application/json')
      .send('{"email":');
    expect(res.status).toBe(400);
    expect(JSON.stringify(res.body)).not.toMatch(/at .*\.(ts|js):\d+/);
  });

  it('a body over 100 kB is refused with 413', async () => {
    const res = await http('post', '/api/v1/auth/login')
      .set('Content-Type', 'application/json')
      .send(JSON.stringify({ email: 'a@test.invalid', password: 'x'.repeat(150_000) }));
    expect(res.status).toBe(413);
  });

  it('validation errors say what failed and never echo a stack', async () => {
    const res = await http('post', '/api/v1/auth/login').send({ email: 'nope', password: 1 });
    expect(res.status).toBe(400);
    expect(res.body.error.message).toBe('Validation failed');
    expect(res.body.error).not.toHaveProperty('stack');
  });

  it('an unknown route is a 404', async () => {
    expect((await http('get', '/api/v1/does-not-exist')).status).toBe(404);
  });

  it('a non-uuid id in an admin route is a 400, not a database error', async () => {
    const admin = await signedIn({ role: 'ADMIN' });
    const res = await http('get', '/api/v1/orders/not-a-uuid', { token: admin.accessToken });
    expect(res.status).toBe(400);
  });

  it('private responses are not cached, and every response carries security headers', async () => {
    const { accessToken } = await signedIn();
    const res = await http('get', '/api/v1/users/me', { token: accessToken });
    expect(res.headers['cache-control']).toMatch(/no-store/);
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers).not.toHaveProperty('x-powered-by');
  });
});
