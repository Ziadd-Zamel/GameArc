import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createUser, createZone, prisma, resetDb, setSettings } from './helpers/db';
import { http } from './helpers/http';

const mail = vi.hoisted(() => ({ sent: [] as { to: string; text: string }[] }));
vi.mock('../src/lib/mailer', () => ({
  sendMail: vi.fn(),
  sendMailInBackground: (m: { to: string; text: string }) => mail.sent.push(m),
}));

const details = (over: Record<string, unknown> = {}) => ({
  name: 'Nour Ali',
  email: 'nour@test.invalid',
  phone: '+201001234567',
  password: 'Strong-Password-1',
  ...over,
});

/** The latest 6-digit code emailed to an address */
function lastCode(to: string) {
  const m = [...mail.sent].reverse().find((x) => x.to === to);
  return /^(\d{6})$/m.exec(m?.text ?? '')?.[1] ?? '';
}
const sendCode = (over: Record<string, unknown> = {}) =>
  http('post', '/api/v1/auth/register/send-otp').send(details(over));
const register = (emailCode: string | undefined, over: Record<string, unknown> = {}) =>
  http('post', '/api/v1/auth/register').send({
    ...details(over),
    ...(emailCode === undefined ? {} : { emailCode }),
  });
/** Lets the next code be sent now (the 60-second resend wait has passed) */
const pastCooldown = (email = 'nour@test.invalid') =>
  prisma.signupEmailCode.updateMany({
    where: { email },
    data: { lastSentAt: new Date(Date.now() - 61_000) },
  });

beforeEach(async () => {
  await resetDb();
  mail.sent.length = 0;
  await createZone('EG', 'EGP');
  await setSettings({ requirePhoneOtp: false });
});

describe('sign-up needs the code emailed to the address', () => {
  it('step 1 emails a code and keeps only a keyed hash; no account exists yet', async () => {
    const res = await sendCode();
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ email: 'nour@test.invalid', otpRequired: false });
    expect(res.body.emailCode).toEqual({ expiresInSeconds: 600, resendInSeconds: 60 });
    const code = lastCode('nour@test.invalid');
    expect(code).toMatch(/^\d{6}$/);
    const row = await prisma.signupEmailCode.findUniqueOrThrow({ where: { email: 'nour@test.invalid' } });
    expect(row.codeHash).toMatch(/^[a-f0-9]{64}$/);
    expect(row.codeHash).not.toContain(code);
    expect(await prisma.user.count()).toBe(0);
  });

  it('the right code creates the account with the email verified and signs it in', async () => {
    await sendCode();
    const res = await register(lastCode('nour@test.invalid'));
    expect(res.status).toBe(201);
    expect(res.body.user).toMatchObject({ email: 'nour@test.invalid', emailVerified: true });
    expect(typeof res.body.accessToken).toBe('string');
    expect((await http('get', '/api/v1/users/me', { token: res.body.accessToken })).status).toBe(200);
  });

  it('no code, a wrong code or another email’s code creates nothing', async () => {
    await sendCode();
    await sendCode({ email: 'sara@test.invalid', phone: '+201002345678' });
    expect((await register(undefined)).status).toBe(400);
    expect((await register('000000')).status).toBe(400);
    expect((await register(lastCode('sara@test.invalid'))).status).toBe(400);
    expect(await prisma.user.count()).toBe(0);
  });

  it('after 5 wrong codes even the right one fails, and an expired code fails', async () => {
    await sendCode();
    const code = lastCode('nour@test.invalid');
    const wrong = code === '000000' ? '111111' : '000000';
    for (let i = 0; i < 5; i++) expect((await register(wrong)).status).toBe(400);
    expect((await register(code)).status).toBe(400);

    await pastCooldown();
    await sendCode();
    await prisma.signupEmailCode.updateMany({ data: { expiresAt: new Date(Date.now() - 1000) } });
    expect((await register(lastCode('nour@test.invalid'))).status).toBe(400);
  });

  it('a code works once: used, it can never create another account', async () => {
    await sendCode();
    const code = lastCode('nour@test.invalid');
    expect((await register(code)).status).toBe(201);
    await prisma.user.deleteMany();
    expect((await register(code)).status).toBe(400);
  });

  it('a new code replaces the old one, after the 60-second wait', async () => {
    await sendCode();
    const old = lastCode('nour@test.invalid');
    expect((await sendCode()).status).toBe(429);
    await pastCooldown();
    expect((await sendCode()).status).toBe(200);
    const fresh = lastCode('nour@test.invalid');
    if (old !== fresh) expect((await register(old)).status).toBe(400);
    expect((await register(fresh)).status).toBe(201);
  });

  it('step 1 refuses an email or phone that has an account, sending nothing', async () => {
    await createUser({ email: 'nour@test.invalid' });
    const res = await sendCode();
    expect(res.status).toBe(409);
    expect(res.body.error.details).toMatchObject({ code: 'ACCOUNT_EXISTS' });
    expect(mail.sent).toHaveLength(0);
  });
});
