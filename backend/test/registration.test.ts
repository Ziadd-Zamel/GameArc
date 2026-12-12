import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createZone, prisma, resetDb, setSettings } from './helpers/db';
import { http } from './helpers/http';

const mail = vi.hoisted(() => ({
  sent: [] as { to: string; text: string; secret?: boolean }[],
  fail: false,
}));
vi.mock('../src/lib/mailer', () => ({
  sendMail: vi.fn(),
  // Like the real one: a failed delivery is logged, never thrown at the request
  sendMailInBackground: (m: { to: string; text: string; secret?: boolean }) => {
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
const register = (b: Record<string, unknown>) => http('post', '/api/v1/auth/register').send(b);

beforeEach(async () => {
  await resetDb();
  mail.sent.length = 0;
  mail.fail = false;
  await createZone('EG', 'EGP');
  await setSettings({ requirePhoneOtp: false });
});

describe('registration signs the customer in at once', () => {
  it('returns the user and working access + refresh tokens, like login, with no email check', async () => {
    const res = await register(body());
    expect(res.status).toBe(201);
    expect(res.body.user).toMatchObject({ email: 'omar@test.invalid', role: 'USER', emailVerified: false });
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
    expect(user.emailVerifiedAt).toBeNull();
  });

  it('emails a verification code, marked secret so it is never printed', async () => {
    await register(body());
    expect(mail.sent).toHaveLength(1);
    expect(mail.sent[0]!.to).toBe('omar@test.invalid');
    expect(mail.sent[0]!.secret).toBe(true);
    expect(mail.sent[0]!.text).toMatch(/^\d{6}$/m);
  });

  it('a failed verification email does not fail the registration', async () => {
    mail.fail = true;
    const res = await register(body());
    expect(res.status).toBe(201);
    expect((await http('get', '/api/v1/users/me', { token: res.body.accessToken })).status).toBe(200);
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

  it('parallel registrations of the same email: exactly one account', async () => {
    const results = await Promise.all(Array.from({ length: 5 }, () => register(body())));
    expect(results.filter((r) => r.status === 201)).toHaveLength(1);
    expect(results.filter((r) => r.status === 409)).toHaveLength(4);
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
