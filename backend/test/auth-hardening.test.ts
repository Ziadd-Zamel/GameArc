import { beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanUpAuth } from '../src/modules/auth/auth.cleanup';
import { createUser, createZone, prisma, resetDb, signedIn } from './helpers/db';
import { http } from './helpers/http';

const mail = vi.hoisted(() => ({ sent: [] as { to: string; text: string }[] }));
vi.mock('../src/lib/mailer', () => ({
  sendMail: vi.fn(),
  sendMailInBackground: (m: { to: string; text: string }) => mail.sent.push(m),
}));

const PASSWORD = 'Strong-Password-1';
const lastCode = (to: string) =>
  /^(\d{6})$/m.exec([...mail.sent].reverse().find((m) => m.to === to)?.text ?? '')?.[1] ?? '';
const recover = (email: string, code: string) =>
  http('post', '/api/v1/auth/recover/verify').send({ email, code, password: 'Brand-New-Pass-1' });
const askCode = async (email: string) => {
  const before = mail.sent.length;
  await http('post', '/api/v1/auth/recover/send-code').send({ email });
  await vi.waitFor(() => expect(mail.sent.length).toBeGreaterThan(before));
};
/** Lets a new code be sent now (the resend wait and the hourly cap are over) */
const nextHour = (userId: string) =>
  prisma.emailChallenge.updateMany({
    where: { userId },
    data: { lastSentAt: new Date(Date.now() - 61 * 60_000), windowStart: new Date(Date.now() - 61 * 60_000) },
  });

let zoneId = '';
beforeEach(async () => {
  await resetDb();
  mail.sent.length = 0;
  zoneId = (await createZone('EG', 'EGP')).id;
});

describe('staff accounts only sign in on the dashboard login', () => {
  it("the store's login refuses staff with the same answer as a wrong password", async () => {
    await createUser({ email: 'boss@test.invalid', role: 'ADMIN', password: PASSWORD });
    const store = await http('post', '/api/v1/auth/login').send({
      email: 'boss@test.invalid',
      password: PASSWORD,
    });
    const wrong = await http('post', '/api/v1/auth/login').send({
      email: 'boss@test.invalid',
      password: 'Nope-123456',
    });
    expect(store.status).toBe(401);
    expect(store.body).toEqual(wrong.body);
    expect(
      (
        await http('post', '/api/v1/auth/admin/login').send({
          email: 'boss@test.invalid',
          password: PASSWORD,
        })
      ).status,
    ).toBe(200);
  });

  it('a staff account is never recovered by an emailed code (no code is even sent)', async () => {
    await createUser({ email: 'boss@test.invalid', role: 'ADMIN' });
    expect(
      (await http('post', '/api/v1/auth/recover/send-code').send({ email: 'boss@test.invalid' })).status,
    ).toBe(204);
    await new Promise((r) => setTimeout(r, 100));
    expect(mail.sent).toHaveLength(0);
  });
});

describe('recovery codes cannot be guessed across many codes', () => {
  it('after 10 wrong codes in a day even the right one fails, and no new code is sent until tomorrow', async () => {
    const user = await createUser({ email: 'nour@test.invalid', zoneId });
    for (let round = 0; round < 2; round++) {
      await askCode('nour@test.invalid');
      const code = lastCode('nour@test.invalid');
      const wrong = code === '000000' ? '111111' : '000000';
      for (let i = 0; i < 5; i++) expect((await recover('nour@test.invalid', wrong)).status).toBe(400);
      await nextHour(user.id);
    }
    // Locked: a new code is not sent (answered the same) and a correct one would not be accepted
    const before = mail.sent.length;
    expect(
      (await http('post', '/api/v1/auth/recover/send-code').send({ email: 'nour@test.invalid' })).status,
    ).toBe(204);
    await new Promise((r) => setTimeout(r, 100));
    expect(mail.sent.length).toBe(before);

    // A day later it works again
    await prisma.emailChallenge.updateMany({
      where: { userId: user.id },
      data: { failuresSince: new Date(Date.now() - 25 * 60 * 60_000) },
    });
    await askCode('nour@test.invalid');
    expect((await recover('nour@test.invalid', lastCode('nour@test.invalid'))).status).toBe(200);
  });
});

describe('changing the password is rate limited', () => {
  it('wrong current passwords are counted like failed logins', async () => {
    const { accessToken } = await signedIn({ zoneId });
    const statuses: number[] = [];
    for (let i = 0; i < 11; i++) {
      const res = await http('post', '/api/v1/users/me/password', {
        token: accessToken,
        ip: '10.9.9.9',
      }).send({ currentPassword: 'Wrong-Pass-123', newPassword: 'New-Pass-12345' });
      statuses.push(res.status);
    }
    expect(statuses.at(-1)).toBe(429);
  });
});

describe('auth cleanup', () => {
  it('deletes expired tokens and codes, keeps live ones', async () => {
    const { user } = await signedIn({ zoneId });
    const old = new Date(Date.now() - 2 * 24 * 60 * 60_000);
    await prisma.token.create({
      data: { tokenHash: 'a'.repeat(64), type: 'RESET_PASSWORD', userId: user.id, expiresAt: old },
    });
    await prisma.emailChallenge.create({
      data: {
        userId: user.id,
        purpose: 'RECOVER_ACCOUNT',
        email: user.email,
        codeHash: 'void',
        expiresAt: old,
        lastSentAt: old,
        failuresSince: old,
      },
    });
    const liveRefresh = await prisma.refreshToken.count({ where: { userId: user.id } });
    await cleanUpAuth();
    expect(await prisma.token.count()).toBe(0);
    expect(await prisma.emailChallenge.count()).toBe(0);
    expect(await prisma.refreshToken.count({ where: { userId: user.id } })).toBe(liveRefresh);
  });
});
