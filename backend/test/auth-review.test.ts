import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  createUser,
  createZone,
  PASSWORD,
  prisma,
  resetDb,
  seedSignupCode,
  setSettings,
  signedIn,
  SIGNUP_CODE,
} from './helpers/db';
import { http } from './helpers/http';

const mail = vi.hoisted(() => ({ sent: [] as { to: string; text: string }[] }));
vi.mock('../src/lib/mailer', () => ({
  sendMail: vi.fn(),
  sendMailInBackground: (m: { to: string; text: string }) => mail.sent.push(m),
}));

const STORE_KEY = 'test-only-store-server-key-0000000000000';
const STORE_IP = '10.200.0.1';

/** A login sent by the store's server for a shopper: always from the store's own address */
const storeLogin = (shopperIp: string, key = STORE_KEY, email = `x-${shopperIp}@test.invalid`) =>
  http('post', '/api/v1/auth/login', { ip: STORE_IP })
    .set('X-Store-Key', key)
    .set('X-Client-IP', shopperIp)
    .send({ email, password: 'Wrong-Password-1' });

beforeEach(async () => {
  await resetDb();
  mail.sent.length = 0;
  await createZone('EG', 'EGP');
  await setSettings({ requirePhoneOtp: false });
});

describe("the store passes on the shopper's IP", () => {
  it("with the store's key, each shopper has their own login limit", async () => {
    for (let i = 0; i < 10; i++) expect((await storeLogin('203.0.113.1')).status).toBe(401);
    expect((await storeLogin('203.0.113.1')).status).toBe(429);
    // Another shopper behind the same store server is not locked out
    expect((await storeLogin('203.0.113.2')).status).toBe(401);
  });

  it('without the right key the header is ignored: a client cannot pick its own IP', async () => {
    const ip = '10.201.0.1';
    const send = (shopperIp: string) =>
      http('post', '/api/v1/auth/login', { ip })
        .set('X-Store-Key', 'not-the-store-key-not-the-store-key-0000')
        .set('X-Client-IP', shopperIp)
        .send({ email: `y-${shopperIp}@test.invalid`, password: 'Wrong-Password-1' });
    for (let i = 0; i < 10; i++) expect((await send(`198.51.100.${i}`)).status).toBe(401);
    expect((await send('198.51.100.99')).status).toBe(429);
  });
});

describe('login failures are also counted per email', () => {
  it('20 wrong passwords for one email from many IPs lock that email only', async () => {
    await createUser({ email: 'target@test.invalid' });
    const wrong = () =>
      http('post', '/api/v1/auth/login').send({
        email: 'Target@test.invalid ',
        password: 'Wrong-Password-1',
      });
    for (let i = 0; i < 20; i++) expect((await wrong()).status).toBe(401);
    expect((await wrong()).status).toBe(429);
    const other = await http('post', '/api/v1/auth/login').send({
      email: 'other@test.invalid',
      password: PASSWORD,
    });
    expect(other.status).toBe(401);
  });
});

describe('wrong sign-up codes have a daily cap per email', () => {
  const register = (emailCode: string) =>
    http('post', '/api/v1/auth/register').send({
      name: 'Nour Ali',
      email: 'nour@test.invalid',
      phone: '+201001234567',
      password: 'Strong-Password-1',
      emailCode,
    });

  it('wrong codes count across codes; at the cap even the right code fails and no new code is sent', async () => {
    await seedSignupCode('nour@test.invalid');
    expect((await register('000000')).status).toBe(400);
    const row = await prisma.signupEmailCode.findUniqueOrThrow({ where: { email: 'nour@test.invalid' } });
    expect(row.failures).toBe(1);

    await seedSignupCode('nour@test.invalid');
    await prisma.signupEmailCode.update({ where: { email: 'nour@test.invalid' }, data: { failures: 10 } });
    expect((await register(SIGNUP_CODE)).status).toBe(400);
    await prisma.signupEmailCode.update({
      where: { email: 'nour@test.invalid' },
      data: { lastSentAt: new Date(Date.now() - 61_000) },
    });
    const send = await http('post', '/api/v1/auth/register/send-otp').send({
      name: 'Nour Ali',
      email: 'nour@test.invalid',
      phone: '+201001234567',
      password: 'Strong-Password-1',
    });
    expect(send.status).toBe(429);
    expect(await prisma.user.count()).toBe(0);
  });

  it('a day later the cap is over', async () => {
    await seedSignupCode('nour@test.invalid');
    await prisma.signupEmailCode.update({
      where: { email: 'nour@test.invalid' },
      data: { failures: 10, failuresSince: new Date(Date.now() - 25 * 60 * 60_000) },
    });
    expect((await register(SIGNUP_CODE)).status).toBe(201);
  });
});

describe('changing the password ends earlier reset links and codes', () => {
  it('a reset link sent before the change no longer works', async () => {
    const { user, accessToken } = await signedIn({ email: 'ali@test.invalid' });
    await http('post', '/api/v1/auth/forgot-password').send({ email: 'ali@test.invalid' });
    const token = await vi.waitFor(() => {
      const match = /token=([\w-]+)/.exec(mail.sent.at(-1)?.text ?? '');
      if (!match) throw new Error('no reset link yet');
      return match[1]!;
    });
    await http('post', '/api/v1/auth/recover/send-code').send({ email: 'ali@test.invalid' });
    await vi.waitFor(() => expect(mail.sent.length).toBe(2));

    const changed = await http('post', '/api/v1/users/me/password', { token: accessToken }).send({
      currentPassword: PASSWORD,
      newPassword: 'New-Pass-12345',
    });
    expect(changed.status).toBe(204);
    const reset = await http('post', '/api/v1/auth/reset-password').send({
      token,
      password: 'Other-Pass-12345',
    });
    expect(reset.status).toBe(400);
    const codes = await prisma.emailChallenge.findMany({ where: { userId: user.id } });
    expect(codes.every((c) => c.codeHash === 'void')).toBe(true);
  });
});

describe('forgot password', () => {
  it('parallel requests make one link', async () => {
    await createUser({ email: 'ali@test.invalid' });
    await Promise.all(
      Array.from({ length: 5 }, () =>
        http('post', '/api/v1/auth/forgot-password').send({ email: 'ali@test.invalid' }),
      ),
    );
    await vi.waitFor(() => expect(mail.sent.length).toBeGreaterThan(0));
    await new Promise((r) => setTimeout(r, 300));
    expect(mail.sent.length).toBe(1);
    expect(await prisma.token.count({ where: { type: 'RESET_PASSWORD' } })).toBe(1);
  });
});
