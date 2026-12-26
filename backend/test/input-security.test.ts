import { describe, expect, it } from 'vitest';
import { envSchema } from '../src/config/env';
import { isOwnUpload, isUploadPath, objectKey, uploadPath } from '../src/modules/uploads/uploads.service';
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

  it('new uploads go into the environment folder (R2_KEY_PREFIX) and their stored path names it', () => {
    expect(uploadPath('products', `${UUID}.webp`, undefined)).toBe(`/uploads/products/${UUID}.webp`);
    expect(uploadPath('products', `${UUID}.webp`, 'dev')).toBe(`/uploads/dev/products/${UUID}.webp`);
    expect(objectKey(`/uploads/dev/products/${UUID}.webp`)).toBe(`dev/products/${UUID}.webp`);
  });

  it('a path at the bucket root keeps its key in every environment, so dev shows production images', () => {
    expect(objectKey(`/uploads/products/${UUID}.webp`)).toBe(`products/${UUID}.webp`);
    expect(isUploadPath(`/uploads/products/${UUID}.webp`, 'products', 'dev')).toBe(true);
  });

  it('paths may name this environment folder, never another one', () => {
    expect(isUploadPath(`/uploads/dev/products/${UUID}.webp`, 'products', 'dev')).toBe(true);
    expect(isUploadPath(`/uploads/dev/products/${UUID}.webp`, 'products', undefined)).toBe(false);
    expect(isUploadPath(`/uploads/staging/products/${UUID}.webp`, 'products', 'dev')).toBe(false);
    expect(isUploadPath(`/uploads/dev/products/${UUID}.webp`, 'avatars', 'dev')).toBe(false);
    expect(isUploadPath(`/uploads/dev/x/products/${UUID}.webp`, 'products', 'dev')).toBe(false);
  });

  it('only an environment own uploads may be deleted: dev never deletes a production image, and the reverse', () => {
    const root = `/uploads/products/${UUID}.webp`;
    const dev = `/uploads/dev/products/${UUID}.webp`;
    expect(isOwnUpload(root, undefined)).toBe(true);
    expect(isOwnUpload(dev, undefined)).toBe(false);
    expect(isOwnUpload(root, 'dev')).toBe(false);
    expect(isOwnUpload(dev, 'dev')).toBe(true);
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

  /** A valid environment for a backend on a computer */
  const local = {
    NODE_ENV: 'development',
    DATABASE_URL: 'postgresql://u:p@127.0.0.1:5432/gamearc_local_test',
    JWT_ACCESS_SECRET: 'x'.repeat(48),
  };

  it('a local backend starts with a throwaway database and nothing else', () => {
    expect(envSchema.safeParse(local).error?.issues ?? []).toEqual([]);
  });

  it.each([
    ['a remote database', { DATABASE_URL: 'postgresql://u:p@db.example.test:5432/gamearc_test' }],
    ['a lasting local database', { DATABASE_URL: 'postgresql://u:p@localhost:5432/app_db' }],
    [
      'R2 keys (its uploads would land beside the real pictures)',
      {
        R2_ACCOUNT_ID: 'acc',
        R2_ACCESS_KEY_ID: 'key',
        R2_SECRET_ACCESS_KEY: 'secret',
        R2_BUCKET: 'bucket',
        R2_PUBLIC_URL: 'https://cdn.example.test',
        R2_KEY_PREFIX: 'local',
      },
    ],
    ['a live Cashly key', { CASHLY_SECRET_KEY: 'sk_live_abc' }],
  ])('a local backend refuses %s', (_name, change) => {
    expect(envSchema.safeParse({ ...local, ...change }).success).toBe(false);
  });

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

  it.each(['../prod', 'dev/', '/dev', 'Dev', 'a b', 'products', 'avatars'])(
    'R2_KEY_PREFIX %j is refused',
    (prefix) => {
      expect(envSchema.safeParse({ ...prod, R2_KEY_PREFIX: prefix }).success).toBe(false);
    },
  );

  it('development takes a Cashly sandbox key with CASHLY_SANDBOX=true and an https PUBLIC_URL', () => {
    const dev = {
      ...prod,
      CASHLY_SANDBOX: 'true',
      CASHLY_SECRET_KEY: 'sk_test_abc',
      PUBLIC_URL: 'https://dev.api.example.test',
    };
    expect(envSchema.safeParse(dev).error?.issues ?? []).toEqual([]);
  });

  it.each([
    [
      'a live key with CASHLY_SANDBOX=true (development never takes real money)',
      { CASHLY_SANDBOX: 'true', CASHLY_SECRET_KEY: 'sk_live_abc' },
    ],
    [
      'a Cashly key without PUBLIC_URL (its webhooks would go to production)',
      { CASHLY_SECRET_KEY: 'sk_live_abc', PUBLIC_URL: undefined },
    ],
    [
      'a Cashly key with an http PUBLIC_URL',
      { CASHLY_SECRET_KEY: 'sk_live_abc', PUBLIC_URL: 'http://api.example.test' },
    ],
    [
      'a Cashly key with a localhost PUBLIC_URL',
      { CASHLY_SECRET_KEY: 'sk_live_abc', PUBLIC_URL: 'https://localhost:3000' },
    ],
  ])('production is refused with %s', (_name, change) => {
    expect(envSchema.safeParse({ ...prod, PUBLIC_URL: 'https://api.example.test', ...change }).success).toBe(
      false,
    );
  });

  it('production takes a live Cashly key with an https PUBLIC_URL', () => {
    const live = { ...prod, CASHLY_SECRET_KEY: 'sk_live_abc', PUBLIC_URL: 'https://api.example.test' };
    expect(envSchema.safeParse(live).error?.issues ?? []).toEqual([]);
  });

  it.each([
    [
      'a FoxReload key without FOXRELOAD_TEST_MODE (a forgotten value must not buy for real)',
      { FOXRELOAD_API_KEY: 'k' },
    ],
    [
      'FOXRELOAD_TEST_MODE=false with CASHLY_SANDBOX=true (sandbox money never buys for real)',
      { FOXRELOAD_API_KEY: 'k', FOXRELOAD_TEST_MODE: 'false', CASHLY_SANDBOX: 'true' },
    ],
    ['FOXRELOAD_TEST_MODE=yes (only true or false)', { FOXRELOAD_TEST_MODE: 'yes' }],
  ])('production is refused with %s', (_name, change) => {
    expect(envSchema.safeParse({ ...prod, ...change }).success).toBe(false);
  });

  it.each(['true', 'false'])('production with a FoxReload key takes FOXRELOAD_TEST_MODE=%s', (mode) => {
    expect(
      envSchema.safeParse({ ...prod, FOXRELOAD_API_KEY: 'k', FOXRELOAD_TEST_MODE: mode }).error?.issues ?? [],
    ).toEqual([]);
  });

  it.each([
    ['a GamesDrop token without GAMESDROP_TEST_MODE', { GAMESDROP_SHOP_TOKEN: 't' }],
    [
      'GAMESDROP_TEST_MODE=false with CASHLY_SANDBOX=true',
      { GAMESDROP_SHOP_TOKEN: 't', GAMESDROP_TEST_MODE: 'false', CASHLY_SANDBOX: 'true' },
    ],
    ['GAMESDROP_TEST_MODE=1 (only true or false)', { GAMESDROP_TEST_MODE: '1' }],
  ])('production is refused with %s', (_name, change) => {
    expect(envSchema.safeParse({ ...prod, ...change }).success).toBe(false);
  });

  it.each(['true', 'false'])('production with a GamesDrop token takes GAMESDROP_TEST_MODE=%s', (mode) => {
    expect(
      envSchema.safeParse({ ...prod, GAMESDROP_SHOP_TOKEN: 't', GAMESDROP_TEST_MODE: mode }).error?.issues ??
        [],
    ).toEqual([]);
  });

  const just2pay = {
    JUST2PAY_ENABLED: 'true',
    JUST2PAY_API_KEY: 'j2p_test_dummy',
    JUST2PAY_WEBHOOK_SECRET: 'dummy',
    JUST2PAY_SANDBOX: 'true',
  };
  const devServer = { ...prod, CASHLY_SANDBOX: 'true' };

  it('Just2Pay is off, and in test mode, unless asked for', () => {
    // Empty, as docker-compose passes values nobody set
    const empty = { JUST2PAY_ENABLED: '', JUST2PAY_API_URL: '', JUST2PAY_API_KEY: '', JUST2PAY_SANDBOX: '' };
    for (const given of [prod, { ...prod, ...empty }])
      expect(envSchema.parse(given)).toMatchObject({
        JUST2PAY_ENABLED: false,
        JUST2PAY_SANDBOX: true,
        JUST2PAY_API_URL: 'https://ecomm.j2p.me',
      });
  });

  it('the development server takes Just2Pay test keys', () => {
    expect(envSchema.safeParse({ ...devServer, ...just2pay }).error?.issues ?? []).toEqual([]);
  });

  it.each([
    ['in real Production', { CASHLY_SANDBOX: undefined }],
    ['with live payments', { JUST2PAY_SANDBOX: 'false' }],
    ['with a live key', { JUST2PAY_API_KEY: 'j2p_live_dummy' }],
    ['without a key', { JUST2PAY_API_KEY: undefined }],
    ['without its webhook secret', { JUST2PAY_WEBHOOK_SECRET: undefined }],
    ['over http', { JUST2PAY_API_URL: 'http://ecomm.j2p.me' }],
    ['with a mistyped switch', { JUST2PAY_ENABLED: 'yes' }],
  ])('Just2Pay is refused %s', (_name, change) => {
    expect(envSchema.safeParse({ ...devServer, ...just2pay, ...change }).success).toBe(false);
  });

  it('real GamesDrop purchases are refused outside production', () => {
    for (const NODE_ENV of ['development', 'test']) {
      expect(envSchema.safeParse({ ...local, NODE_ENV, GAMESDROP_TEST_MODE: 'false' }).success).toBe(false);
      expect(envSchema.safeParse({ ...local, NODE_ENV, GAMESDROP_SHOP_TOKEN: 't' }).success).toBe(true);
    }
  });

  it('real FoxReload purchases are refused outside production', () => {
    for (const NODE_ENV of ['development', 'test']) {
      expect(envSchema.safeParse({ ...local, NODE_ENV, FOXRELOAD_TEST_MODE: 'false' }).success).toBe(false);
      expect(envSchema.safeParse({ ...local, NODE_ENV, FOXRELOAD_API_KEY: 'k' }).success).toBe(true);
    }
  });

  it('NODE_ENV=test is accepted', () => {
    expect(envSchema.safeParse({ ...local, NODE_ENV: 'test' }).success).toBe(true);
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
