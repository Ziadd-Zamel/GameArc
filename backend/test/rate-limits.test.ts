import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createZone, resetDb, setSettings } from './helpers/db';
import { app, http } from './helpers/http';

vi.mock('../src/lib/mailer', () => ({ sendMail: vi.fn(), sendMailInBackground: vi.fn() }));

const STORE_KEY = 'test-only-store-server-key-0000000000000';

/** `count` GETs of a public read from one address; returns how many the general limit refused */
async function refusedOf(count: number, ip: string, headers: Record<string, string> = {}) {
  let refused = 0;
  for (let i = 0; i < count; i++) {
    const res = await request(app).get('/api/v1/settings/public').set('X-Forwarded-For', ip).set(headers);
    if (res.status === 429) refused++;
  }
  return refused;
}

describe('the general per-IP limit (300 a minute)', () => {
  it("never refuses the store's own cached reads (its key, no shopper IP)", async () => {
    expect(await refusedOf(310, '10.250.0.1', { 'X-Store-Key': STORE_KEY })).toBe(0);
  });

  it('still counts reads with a wrong key, so the key is what lifts it', async () => {
    expect(
      await refusedOf(305, '10.250.0.2', { 'X-Store-Key': 'not-the-store-key-000000000000000000000' }),
    ).toBe(5);
  });

  it("still counts writes with the store's key and no shopper IP", async () => {
    let refused = 0;
    for (let i = 0; i < 305; i++) {
      const res = await request(app)
        .post('/api/v1/no-such-route')
        .set('X-Forwarded-For', '10.250.0.3')
        .set('X-Store-Key', STORE_KEY)
        .send({});
      if (res.status === 429) refused++;
    }
    expect(refused).toBeGreaterThan(0);
  });
});

describe('per-email code limits say how long to wait', () => {
  // Sign-up needs an active zone (503 otherwise); only the email code, no SMS
  beforeEach(async () => {
    await resetDb();
    await createZone('EG', 'EGP');
    await setSettings({ requirePhoneOtp: false });
  });

  it('a second sign-up code within the minute is refused with Retry-After', async () => {
    const body = {
      name: 'Nour Ali',
      email: 'wait@test.invalid',
      phone: '+201001234599',
      password: 'Strong-Password-1',
    };
    expect((await http('post', '/api/v1/auth/register/send-otp').send(body)).status).toBe(200);
    const again = await http('post', '/api/v1/auth/register/send-otp').send(body);
    expect(again.status).toBe(429);
    const seconds = Number(again.headers['retry-after']);
    expect(seconds).toBeGreaterThan(0);
    expect(seconds).toBeLessThanOrEqual(60);
  });
});
