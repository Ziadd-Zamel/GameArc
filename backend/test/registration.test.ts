import { beforeEach, describe, expect, it, vi } from 'vitest';
import { SIGNUP_CODE, createZone, prisma, resetDb, seedSignupCode, setSettings } from './helpers/db';
import { http } from './helpers/http';

const mail = vi.hoisted(() => ({
  sent: [] as { to: string; text: string; html?: string }[],
  fail: false,
}));
vi.mock('../src/lib/mailer', () => ({
  sendMail: vi.fn(),
  // Like the real one: a failed delivery is logged, never thrown at the request
  sendMailInBackground: (m: { to: string; text: string; html?: string }) => {
    if (mail.fail) return void Promise.reject(new Error('SMTP down')).catch(() => undefined);
    mail.sent.push(m);
  },
}));

const body = (over: Record<string, unknown> = {}) => ({
  name: 'Omar Hassan',
  email: 'omar@test.invalid',
  phone: '+201112223334',
  password: 'Good-Password-9',
  ...over,
});
/** Step 2, with the code seeded for the address as step 1 would leave it (step 1 itself: signup-code.test.ts) */
const register = (b: Record<string, unknown>) =>
  http('post', '/api/v1/auth/register').send({ emailCode: SIGNUP_CODE, ...b });
const sendCode = (b: Record<string, unknown>) => http('post', '/api/v1/auth/register/send-otp').send(b);

beforeEach(async () => {
  await resetDb();
  mail.sent.length = 0;
  mail.fail = false;
  await createZone('EG', 'EGP');
  await setSettings({ requirePhoneOtp: false });
  await seedSignupCode('omar@test.invalid');
});

describe('registration signs the customer in once the emailed code is typed', () => {
  it('returns the user (email verified) and working access + refresh tokens, like login', async () => {
    const res = await register(body());
    expect(res.status).toBe(201);
    expect(res.body.user).toMatchObject({ email: 'omar@test.invalid', role: 'USER', emailVerified: true });
    expect(res.body.user).not.toHaveProperty('password');
    // The access token works straight away: no login request
    const me = await http('get', '/api/v1/users/me', { token: res.body.accessToken });
    expect(me.status).toBe(200);
    expect(me.body.id).toBe(res.body.user.id);
    const refreshed = await http('post', '/api/v1/auth/refresh').send({
      refreshToken: res.body.refreshToken,
    });
    expect(refreshed.status).toBe(200);
    // Same keys as the login answer
    const login = await http('post', '/api/v1/auth/login').send({
      email: 'omar@test.invalid',
      password: 'Good-Password-9',
    });
    expect(Object.keys(res.body).sort()).toEqual(Object.keys(login.body).sort());
  });

  it('hashes the password (never stored or returned as typed)', async () => {
    await register(body());
    const user = await prisma.user.findUniqueOrThrow({ where: { email: 'omar@test.invalid' } });
    expect(user.password).not.toContain('Good-Password-9');
    expect(user.password.length).toBeGreaterThan(40);
    expect(user.emailVerifiedAt).not.toBeNull();
  });

  it('step 1 emails the sign-up code, in Arabic unless asked otherwise; step 2 emails nothing more', async () => {
    await sendCode(body({ email: 'mona@test.invalid', phone: '+201112229999' }));
    expect(mail.sent).toHaveLength(1);
    expect(mail.sent[0]!.to).toBe('mona@test.invalid');
    expect(mail.sent[0]!.html).toContain('lang="ar"');
    expect(mail.sent[0]!.text).toMatch(/^\d{6}$/m);
    mail.sent.length = 0;
    await register(body());
    expect(mail.sent).toHaveLength(0);
  });

  it('a step 1 email in English when asked', async () => {
    await sendCode(body({ email: 'mona@test.invalid', phone: '+201112229999', locale: 'en' }));
    expect(mail.sent).toHaveLength(1);
    expect(mail.sent[0]!.html).toContain('lang="en"');
  });

  it('a failed delivery of the code still answers step 1 (the customer asks for a new one)', async () => {
    mail.fail = true;
    expect((await sendCode(body({ email: 'mona@test.invalid', phone: '+201112229999' }))).status).toBe(200);
  });

  it('normalises the email (case, spaces) so one address is one account', async () => {
    const res = await register(body({ email: '  OMAR@Test.Invalid ' }));
    expect(res.status).toBe(201);
    expect(res.body.user.email).toBe('omar@test.invalid');
    expect((await register(body({ email: 'Omar@TEST.invalid', phone: '+201000000001' }))).status).toBe(409);
  });

  it('a used email or phone is refused with ACCOUNT_EXISTS, the same answer for both', async () => {
    await register(body());
    const email = await register(body({ phone: '+201000000002' }));
    const phone = await register(body({ email: 'new@test.invalid' }));
    for (const r of [email, phone]) {
      expect(r.status).toBe(409);
      expect(r.body.error.details).toEqual({ code: 'ACCOUNT_EXISTS' });
      expect(r.body).not.toHaveProperty('accessToken');
    }
    expect(email.body.error.message).toBe(phone.body.error.message);
  });

  it('parallel registrations of the same email: exactly one account (the code works once)', async () => {
    const results = await Promise.all(Array.from({ length: 5 }, () => register(body())));
    expect(results.filter((r) => r.status === 201)).toHaveLength(1);
    expect(results.filter((r) => r.status === 400 || r.status === 409)).toHaveLength(4);
    expect(await prisma.user.count()).toBe(1);
  });

  it('refuses weak passwords, bad data and attempts to choose a role or token lifetime', async () => {
    for (const bad of [
      body({ password: 'short' }),
      body({ email: 'not-an-email' }),
      body({ phone: '12345' }),
      body({ name: '' }),
      body({ role: 'ADMIN' }),
      body({ emailVerified: true }),
      body({ accessTokenExpiresIn: '365d' }),
    ]) {
      expect((await register(bad)).status).toBe(400);
    }
    expect(await prisma.user.count()).toBe(0);
  });
});
