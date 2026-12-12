import { beforeEach, describe, expect, it, vi } from 'vitest';
import { env, envSchema } from '../src/config/env';
import { isSealed, openCode, sealCode } from '../src/lib/code-vault';
import { createOrder, createUser, createZone, prisma, resetDb, signedIn } from './helpers/db';
import { http } from './helpers/http';

const UNREADABLE = '[code unreadable: check CODES_ENCRYPTION_KEY]';

/** The vault reads its key once, when the module loads: load a fresh copy (and env) under another key */
async function vaultWithKey(key: string | undefined) {
  vi.resetModules();
  vi.stubEnv('CODES_ENCRYPTION_KEY', key);
  try {
    return await import('../src/lib/code-vault.js');
  } finally {
    vi.unstubAllEnvs();
  }
}

describe('encryption and decryption', () => {
  it('seals a code so the stored value does not contain it, and opens it back', () => {
    const sealed = sealCode('XXXX-YYYY-ZZZZ');
    expect(sealed).toMatch(/^enc:v1:[\w-]+:[\w-]+:[\w-]+$/);
    expect(sealed).not.toContain('XXXX');
    expect(isSealed(sealed)).toBe(true);
    expect(openCode(sealed)).toBe('XXXX-YYYY-ZZZZ');
  });

  it('the same code sealed twice gives different values (random IV)', () => {
    expect(sealCode('SAME')).not.toBe(sealCode('SAME'));
  });

  it('keeps unicode and empty codes intact', () => {
    expect(openCode(sealCode('كود-١٢٣ ✓'))).toBe('كود-١٢٣ ✓');
    expect(openCode(sealCode(''))).toBe('');
  });

  it('a tampered value is never shown as a code (GCM authentication)', () => {
    const sealed = sealCode('REAL-CODE');
    const parts = sealed.split(':');
    const data = Buffer.from(parts[4]!, 'base64url');
    data[0] = data[0]! ^ 1;
    parts[4] = data.toString('base64url');
    expect(openCode(parts.join(':'))).toBe(UNREADABLE);
    expect(openCode('enc:v1:garbage')).toBe(UNREADABLE);
  });

  it('uses the configured CODES_ENCRYPTION_KEY (the test key is set)', () => {
    expect(env.CODES_ENCRYPTION_KEY).toBeTruthy();
    expect(Buffer.from(env.CODES_ENCRYPTION_KEY!, 'base64url')).toHaveLength(32);
  });
});

describe('invalid or changed keys', () => {
  it('a code sealed with one key cannot be read with another', async () => {
    const sealed = sealCode('MONEY-CODE');
    const other = await vaultWithKey(Buffer.alloc(32, 7).toString('base64url'));
    expect(other.openCode(sealed)).toBe(UNREADABLE);
    expect(other.openCode(other.sealCode('X'))).toBe('X');
  });

  it('without CODES_ENCRYPTION_KEY a key derived from the JWT secret is used, and differs from the real key', async () => {
    const derived = await vaultWithKey(undefined);
    const sealed = derived.sealCode('DEV-CODE');
    expect(derived.openCode(sealed)).toBe('DEV-CODE');
    expect(openCode(sealed)).toBe(UNREADABLE);
  });

  it('the environment refuses a key that is not 32 bytes', () => {
    const base = { ...process.env };
    expect(envSchema.safeParse({ ...base, CODES_ENCRYPTION_KEY: 'too-short' }).success).toBe(false);
    expect(
      envSchema.safeParse({ ...base, CODES_ENCRYPTION_KEY: Buffer.alloc(16).toString('base64url') }).success,
    ).toBe(false);
    expect(
      envSchema.safeParse({ ...base, CODES_ENCRYPTION_KEY: Buffer.alloc(32).toString('base64url') }).success,
    ).toBe(true);
  });
});

describe('legacy plaintext codes', () => {
  it('codes stored before encryption read back unchanged', () => {
    expect(isSealed('OLD-PLAIN-CODE')).toBe(false);
    expect(openCode('OLD-PLAIN-CODE')).toBe('OLD-PLAIN-CODE');
  });
});

describe('who can see delivered codes', () => {
  let zoneId = '';
  beforeEach(async () => {
    await resetDb();
    zoneId = (await createZone('EG', 'EGP')).id;
  });

  it('the owner sees the codes of a completed order, including old plaintext ones', async () => {
    const { user, accessToken } = await signedIn({ zoneId });
    const order = await createOrder({
      userId: user.id,
      zoneId,
      status: 'COMPLETED',
      deliveredCodes: [sealCode('NEW-CODE'), 'LEGACY-CODE'],
    });
    const res = await http('get', `/api/v1/orders/me/${order.id}`, { token: accessToken });
    expect(res.status).toBe(200);
    expect(res.body.codes).toEqual(['NEW-CODE', 'LEGACY-CODE']);
    expect(JSON.stringify(res.body)).not.toContain('enc:v1:');
  });

  it('another customer gets 404 for the order and never sees its codes', async () => {
    const owner = await createUser({ zoneId });
    const order = await createOrder({
      userId: owner.id,
      zoneId,
      status: 'COMPLETED',
      deliveredCodes: [sealCode('SECRET')],
    });
    const { accessToken } = await signedIn({ zoneId });
    const res = await http('get', `/api/v1/orders/me/${order.id}`, { token: accessToken });
    expect(res.status).toBe(404);
    expect(JSON.stringify(res.body)).not.toContain('SECRET');
    const list = await http('get', '/api/v1/orders/me', { token: accessToken });
    expect(JSON.stringify(list.body)).not.toContain('SECRET');
  });

  it('codes are hidden while the order is not finished', async () => {
    const { user, accessToken } = await signedIn({ zoneId });
    for (const status of ['PENDING_PAYMENT', 'PAID', 'PROCESSING', 'CANCELED'] as const) {
      const order = await createOrder({
        userId: user.id,
        zoneId,
        status,
        deliveredCodes: [sealCode('EARLY')],
      });
      const res = await http('get', `/api/v1/orders/me/${order.id}`, { token: accessToken });
      expect(res.body.codes).toEqual([]);
    }
  });

  it('the admin order list never carries codes; the order detail needs orders:read', async () => {
    const { user } = await signedIn({ zoneId });
    const order = await createOrder({
      userId: user.id,
      zoneId,
      status: 'COMPLETED',
      deliveredCodes: [sealCode('ADM')],
    });
    const admin = await signedIn({ role: 'ADMIN' });
    const list = await http('get', '/api/v1/orders', { token: admin.accessToken });
    expect(list.status).toBe(200);
    expect(JSON.stringify(list.body)).not.toContain('ADM');
    const detail = await http('get', `/api/v1/orders/${order.id}`, { token: admin.accessToken });
    expect(detail.body.codes).toEqual(['ADM']);
    const stored = await prisma.order.findUniqueOrThrow({ where: { id: order.id } });
    expect(stored.deliveredCodes[0]).toMatch(/^enc:v1:/);
  });
});
