import { describe, expect, it } from 'vitest';
import { env } from '../src/config/env';
import { assertSafeTestDatabase, blockedConnections } from './safety';

describe('test safety guards', () => {
  it('runs with NODE_ENV=test and no real payment, supplier, SMS, R2 or SMTP keys', () => {
    expect(env.NODE_ENV).toBe('test');
    expect(env.CASHLY_SECRET_KEY).toBeFalsy();
    expect(env.SMS_PROVIDER).toBe('off');
    expect(env.R2_ACCESS_KEY_ID).toBeFalsy();
    expect(env.SMTP_HOST).toBeFalsy();
  });

  it.each([
    'postgresql://u:p@db.prod.example.com:5432/gamearc_test',
    'postgresql://u:p@10.0.0.5:5432/gamearc_test',
    'postgresql://u:p@localhost:5432/gamearc',
    'postgresql://u:p@localhost:5432/gamearc_production',
    'not a url',
  ])('refuses a database that is not a local throwaway one: %s', (url) => {
    expect(() => assertSafeTestDatabase(url)).toThrow();
  });

  it('the refusal never prints the URL (it may hold a password)', () => {
    let message = '';
    try {
      assertSafeTestDatabase('postgresql://u:SuperSecret@db.prod.example.com:5432/app');
    } catch (e) {
      message = String(e);
    }
    expect(message).toMatch(/Refusing/);
    expect(message).not.toContain('SuperSecret');
  });

  it('accepts local _test and _ci databases', () => {
    expect(() => assertSafeTestDatabase('postgresql://ci:ci@localhost:5432/gamearc_test')).not.toThrow();
    expect(() => assertSafeTestDatabase('postgresql://ci:ci@postgres:5432/gamearc_ci')).not.toThrow();
  });

  it('outgoing network requests are blocked', async () => {
    const before = blockedConnections.length;
    await expect(fetch('https://example.com', { signal: AbortSignal.timeout(5000) })).rejects.toThrow();
    expect(blockedConnections.length).toBeGreaterThan(before);
  });
});
