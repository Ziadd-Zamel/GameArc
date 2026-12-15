import { createHmac } from 'node:crypto';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { sealCode } from '../src/lib/code-vault';
import { issueTokens } from '../src/modules/auth/sessions.service';
import { createOrder, createUser, createZone, prisma, resetDb, setSettings } from './helpers/db';
import { http } from './helpers/http';

const mail = vi.hoisted(() => ({ sent: [] as { to: string; text: string }[] }));
vi.mock('../src/lib/mailer', () => ({
  sendMail: vi.fn(),
  sendMailInBackground: (m: { to: string; text: string }) => mail.sent.push(m),
}));

/** Cashly's API, faked: every page it is asked about is paid in full for what it was made for */
const cashly = vi.hoisted(() => ({ pages: new Map<string, unknown>() }));
vi.mock('../src/modules/payments/cashly', async (importOriginal) => {
  const real = await importOriginal<typeof import('../src/modules/payments/cashly')>();
  return {
    ...real,
    getPayment: vi.fn(async (token: string) => {
      const page = cashly.pages.get(token);
      if (!page) throw new Error('unknown page');
      return page;
    }),
  };
});

let zoneId = '';
const NEW_PASSWORD = 'Owner-New-Password-1';

/** The latest 6-digit code emailed to an address */
function lastCode(to: string) {
  const m = [...mail.sent].reverse().find((x) => x.to === to);
  return /^(\d{6})$/m.exec(m?.text ?? '')?.[1] ?? '';
}
/**
 * An account whose email is not verified yet (one made before sign-up needed the emailed code, or whose email an
 * admin changed), signed in, with a verification code sent to its session: the state these tests start from.
 * Sign-up itself now always proves the email first (signup-code.test.ts).
 */
async function register(email: string, password = 'Attacker-Pass-1', _phone?: string) {
  const user = await createUser({ email, password, zoneId });
  const tokens = await issueTokens(user);
  await http('post', '/api/v1/auth/email/send-code', { token: tokens.accessToken }).send({});
  return { status: 201, body: { user: { id: user.id }, ...tokens } };
}
/** Sign-up through the API: refused for an email or phone that has an account */
const signUpStep1 = (email: string, phone: string) =>
  http('post', '/api/v1/auth/register/send-otp').send({
    name: 'Someone',
    email,
    phone,
    password: 'x-Owner-Pass-1',
  });
const mailsTo = (to: string) => mail.sent.filter((m) => m.to === to).length;
/** Asks for a recovery code; it goes out in the background, so this waits for the email */
async function askRecovery(email: string) {
  const before = mailsTo(email);
  const res = await http('post', '/api/v1/auth/recover/send-code').send({ email });
  await vi.waitFor(() => expect(mailsTo(email)).toBeGreaterThan(before));
  return res;
}
const verify = (token: string, code: string) =>
  http('post', '/api/v1/auth/email/verify', { token }).send({ code });
const sendCode = (token: string, ip?: string) =>
  http('post', '/api/v1/auth/email/send-code', { token, ip }).send({});
const me = (token: string) => http('get', '/api/v1/users/me', { token });
/** Lets the next code be sent now (the 60-second resend wait has passed) */
const pastCooldown = (userId: string) =>
  prisma.emailChallenge.updateMany({
    where: { userId },
    data: { lastSentAt: new Date(Date.now() - 61_000) },
  });

beforeEach(async () => {
  await resetDb();
  mail.sent.length = 0;
  cashly.pages.clear();
  zoneId = (await createZone('EG', 'EGP')).id;
  await setSettings({ requirePhoneOtp: false });
});

describe('email verification', () => {
  it('the emailed code verifies the email; buying never needed it', async () => {
    const reg = await register('ok@test.invalid');
    const res = await verify(reg.body.accessToken, lastCode('ok@test.invalid'));
    expect(res.status).toBe(200);
    expect(res.body.user.emailVerified).toBe(true);
    const row = await prisma.user.findUniqueOrThrow({ where: { email: 'ok@test.invalid' } });
    expect(row.emailVerifiedAt).not.toBeNull();
  });

  it('only a keyed hash of the code is stored', async () => {
    await register('hash@test.invalid');
    const code = lastCode('hash@test.invalid');
    const row = await prisma.emailChallenge.findFirstOrThrow();
    expect(row.codeHash).toMatch(/^[0-9a-f]{64}$/);
    expect(row.codeHash).not.toContain(code);
    // Not a plain (unkeyed) hash of the code either
    expect(row.codeHash).not.toBe(createHmac('sha256', '').update(code).digest('hex'));
  });

  it('a wrong code is refused and counted; after 5 wrong ones even the right code fails', async () => {
    const reg = await register('wrong@test.invalid');
    const code = lastCode('wrong@test.invalid');
    const wrong = code === '000000' ? '111111' : '000000';
    const first = await verify(reg.body.accessToken, wrong);
    expect(first.status).toBe(400);
    expect((await prisma.emailChallenge.findFirstOrThrow()).attempts).toBe(1);
    for (let i = 0; i < 4; i++) await verify(reg.body.accessToken, wrong);
    expect((await verify(reg.body.accessToken, code)).status).toBe(400);
  });

  it('an expired code is refused', async () => {
    const reg = await register('late@test.invalid');
    await prisma.emailChallenge.updateMany({ data: { expiresAt: new Date(Date.now() - 1000) } });
    expect((await verify(reg.body.accessToken, lastCode('late@test.invalid'))).status).toBe(400);
  });

  it('a code works once', async () => {
    const reg = await register('once@test.invalid');
    const code = lastCode('once@test.invalid');
    expect((await verify(reg.body.accessToken, code)).status).toBe(200);
    // Already verified: nothing more to verify with it
    expect((await verify(reg.body.accessToken, code)).status).toBe(409);
  });

  it('a new code replaces the old one', async () => {
    const reg = await register('replace@test.invalid');
    const old = lastCode('replace@test.invalid');
    await pastCooldown(reg.body.user.id);
    expect((await sendCode(reg.body.accessToken)).status).toBe(200);
    const fresh = lastCode('replace@test.invalid');
    if (old !== fresh) expect((await verify(reg.body.accessToken, old)).status).toBe(400);
    expect((await verify(reg.body.accessToken, fresh)).status).toBe(200);
  });

  it('resend waits 60 seconds and is capped per account per hour', async () => {
    const reg = await register('limits@test.invalid');
    const res = await sendCode(reg.body.accessToken);
    expect(res.status).toBe(429);
    for (let i = 0; i < 4; i++) {
      await pastCooldown(reg.body.user.id);
      expect((await sendCode(reg.body.accessToken)).status).toBe(200);
    }
    await pastCooldown(reg.body.user.id);
    expect((await sendCode(reg.body.accessToken)).status).toBe(429); // 5 an hour
  });

  it('is rate limited per IP', async () => {
    const ip = '10.200.0.1';
    const statuses: number[] = [];
    for (let i = 0; i < 11; i++) {
      const reg = await register(
        `ip${i}@test.invalid`,
        'Attacker-Pass-1',
        `+2010000000${String(i).padStart(2, '0')}`,
      );
      await pastCooldown(reg.body.user.id);
      statuses.push((await sendCode(reg.body.accessToken, ip)).status);
    }
    expect(statuses.slice(0, 10).every((s) => s === 200)).toBe(true);
    expect(statuses[10]).toBe(429);
  });

  it('a code works only in the session that asked for it, and verifying ends the other sessions', async () => {
    const reg = await register('two@test.invalid', 'Pass-Word-123');
    const other = await http('post', '/api/v1/auth/login').send({
      email: 'two@test.invalid',
      password: 'Pass-Word-123',
    });
    const code = lastCode('two@test.invalid');
    expect((await verify(other.body.accessToken, code)).status).toBe(400);
    expect((await verify(reg.body.accessToken, code)).status).toBe(200);
    expect((await me(reg.body.accessToken)).status).toBe(200);
    expect((await me(other.body.accessToken)).status).toBe(401);
  });

  it('needs a signed-in session', async () => {
    expect((await http('post', '/api/v1/auth/email/send-code').send({})).status).toBe(401);
    expect((await http('post', '/api/v1/auth/email/verify').send({ code: '123456' })).status).toBe(401);
  });

  it('an admin changing the email clears its verification', async () => {
    const reg = await register('first@test.invalid');
    await verify(reg.body.accessToken, lastCode('first@test.invalid'));
    const admin = await createUser({ role: 'ADMIN' });
    const { accessToken } = await issueTokens(admin);
    await http('patch', `/api/v1/users/${reg.body.user.id}`, { token: accessToken }).send({
      email: 'second@test.invalid',
    });
    const row = await prisma.user.findUniqueOrThrow({ where: { id: reg.body.user.id } });
    expect(row.emailVerifiedAt).toBeNull();
  });
});

describe('account pre-hijacking and recovery by the email owner', () => {
  it('the owner takes back an account someone registered with their email: the intruder is out, their orders hidden', async () => {
    // The attacker signs up with the victim's address and buys something
    const attacker = await register('victim@test.invalid', 'Attacker-Pass-1');
    expect(attacker.status).toBe(201);
    const victimId = attacker.body.user.id;
    const planted = await createOrder({
      userId: victimId,
      zoneId,
      status: 'COMPLETED',
      deliveredCodes: [sealCode('ATTACKER-CODE-1')],
    });

    // The real owner can't register (taken) and recovers through their inbox, without leaving checkout
    expect((await signUpStep1('victim@test.invalid', '+201555555555')).status).toBe(409);
    const ask = await askRecovery('victim@test.invalid');
    expect(ask.status).toBe(204);
    const recovered = await http('post', '/api/v1/auth/recover/verify').send({
      email: 'victim@test.invalid',
      code: lastCode('victim@test.invalid'),
      password: NEW_PASSWORD,
    });
    expect(recovered.status).toBe(200);
    expect(recovered.body.user.emailVerified).toBe(true);
    expect((await me(recovered.body.accessToken)).status).toBe(200);

    // The attacker's session, refresh token and password are all dead
    expect((await me(attacker.body.accessToken)).status).toBe(401);
    expect(
      (await http('post', '/api/v1/auth/refresh').send({ refreshToken: attacker.body.refreshToken })).status,
    ).toBe(401);
    expect(
      (
        await http('post', '/api/v1/auth/login').send({
          email: 'victim@test.invalid',
          password: 'Attacker-Pass-1',
        })
      ).status,
    ).toBe(401);

    // The attacker's order is neither handed over nor shown (its codes included); it stays for the books
    const list = await http('get', '/api/v1/orders/me', { token: recovered.body.accessToken });
    expect(list.body.data).toHaveLength(0);
    expect(
      (await http('get', `/api/v1/orders/me/${planted.id}`, { token: recovered.body.accessToken })).status,
    ).toBe(404);
    expect(await prisma.order.count({ where: { id: planted.id } })).toBe(1);

    // New orders on the recovered account are the owner's and visible
    const own = await createOrder({ userId: victimId, zoneId });
    const after = await http('get', '/api/v1/orders/me', { token: recovered.body.accessToken });
    expect(after.body.data.map((o: { id: string }) => o.id)).toEqual([own.id]);
  });

  it('recovering a verified account is a plain password reset: its orders stay visible', async () => {
    const reg = await register('owner@test.invalid');
    await verify(reg.body.accessToken, lastCode('owner@test.invalid'));
    const order = await createOrder({ userId: reg.body.user.id, zoneId });
    await askRecovery('owner@test.invalid');
    const recovered = await http('post', '/api/v1/auth/recover/verify').send({
      email: 'owner@test.invalid',
      code: lastCode('owner@test.invalid'),
      password: NEW_PASSWORD,
    });
    expect(recovered.status).toBe(200);
    const list = await http('get', '/api/v1/orders/me', { token: recovered.body.accessToken });
    expect(list.body.data.map((o: { id: string }) => o.id)).toEqual([order.id]);
  });

  it('a reset link proves the email the same way: the intruder is out', async () => {
    const attacker = await register('link@test.invalid', 'Attacker-Pass-1');
    await http('post', '/api/v1/auth/forgot-password').send({ email: 'link@test.invalid' });
    const link = await vi.waitFor(() => {
      const found = [...mail.sent].reverse().find((m) => /reset-password\?token=/.test(m.text));
      if (!found) throw new Error('no reset email yet');
      return found;
    });
    const token = new URL(/https?:\/\/\S+/.exec(link.text)![0]).searchParams.get('token')!;
    expect(
      (await http('post', '/api/v1/auth/reset-password').send({ token, password: NEW_PASSWORD })).status,
    ).toBe(204);
    expect((await me(attacker.body.accessToken)).status).toBe(401);
    const row = await prisma.user.findUniqueOrThrow({ where: { email: 'link@test.invalid' } });
    expect(row.emailVerifiedAt).not.toBeNull();
    expect(row.ordersVisibleFrom).not.toBeNull();
  });

  it('reveals nothing about unknown emails; a wrong or reused code is refused', async () => {
    const unknown = await http('post', '/api/v1/auth/recover/send-code').send({
      email: 'nobody@test.invalid',
    });
    expect(unknown.status).toBe(204);
    await new Promise((r) => setTimeout(r, 100));
    expect(mail.sent).toHaveLength(0);
    const noAccount = await http('post', '/api/v1/auth/recover/verify').send({
      email: 'nobody@test.invalid',
      code: '123456',
      password: NEW_PASSWORD,
    });
    await register('real@test.invalid');
    await askRecovery('real@test.invalid');
    const code = lastCode('real@test.invalid');
    const wrongCode = await http('post', '/api/v1/auth/recover/verify').send({
      email: 'real@test.invalid',
      code: code === '000000' ? '111111' : '000000',
      password: NEW_PASSWORD,
    });
    expect(noAccount.status).toBe(400);
    expect(wrongCode.status).toBe(400);
    expect(noAccount.body.error.message).toBe(wrongCode.body.error.message);

    const ok = { email: 'real@test.invalid', code, password: NEW_PASSWORD };
    expect((await http('post', '/api/v1/auth/recover/verify').send(ok)).status).toBe(200);
    expect((await http('post', '/api/v1/auth/recover/verify').send(ok)).status).toBe(400);
  });

  it('a second recovery request inside the cooldown is answered the same, sending nothing more', async () => {
    await register('quiet@test.invalid');
    const before = mail.sent.length;
    expect(
      (await http('post', '/api/v1/auth/recover/send-code').send({ email: 'quiet@test.invalid' })).status,
    ).toBe(204);
    expect(
      (await http('post', '/api/v1/auth/recover/send-code').send({ email: 'quiet@test.invalid' })).status,
    ).toBe(204);
    await vi.waitFor(() => expect(mail.sent.length).toBe(before + 1));
    await new Promise((r) => setTimeout(r, 100));
    expect(mail.sent.length).toBe(before + 1);
  });

  it('a blocked account cannot be recovered into a session', async () => {
    const reg = await register('blocked@test.invalid');
    await prisma.user.update({ where: { id: reg.body.user.id }, data: { isActive: false } });
    await askRecovery('blocked@test.invalid');
    const res = await http('post', '/api/v1/auth/recover/verify').send({
      email: 'blocked@test.invalid',
      code: lastCode('blocked@test.invalid'),
      password: NEW_PASSWORD,
    });
    expect(res.status).toBe(403);
    expect(res.body).not.toHaveProperty('accessToken');
  });
});

describe('order ownership and gift card codes (bug #1)', () => {
  function signedWebhook(data: Record<string, unknown>) {
    const raw = JSON.stringify({ event: 'payment.confirmed', data });
    const t = Math.floor(Date.now() / 1000);
    const v1 = createHmac('sha256', process.env.CASHLY_WEBHOOK_SECRET!).update(`${t}.${raw}`).digest('hex');
    return http('post', '/api/v1/payments/cashly/webhook')
      .set('Content-Type', 'application/json')
      .set('X-Cashly-Signature', `t=${t},v1=${v1}`)
      .send(raw);
  }

  /** A guest checkout from before accounts were made at checkout, waiting for its payment */
  async function legacyCheckout(email: string) {
    const s = await prisma.checkoutSession.create({
      data: {
        idempotencyKey: crypto.randomUUID(),
        name: 'Guest',
        email,
        phone: '+201777777777',
        passwordHash: 'scrypt$guest',
        orderDraft: {
          zoneId,
          kind: 'GIFT_CARD',
          productNameEn: 'P',
          productNameAr: 'P',
          packageNameEn: 'K',
          packageNameAr: 'K',
          regionCode: 'GLB',
          quantity: 1,
          unitPrice: '100',
          totalPrice: '100',
          currency: 'EGP',
          checkoutData: {},
          isTest: false,
        },
        totalPrice: '100',
        currency: 'EGP',
        paymentInvoiceId: `ps_${crypto.randomUUID()}`,
        paymentAmount: '100',
        paymentCurrency: 'EGP',
        expiresAt: new Date(Date.now() + 60 * 60_000),
      },
    });
    cashly.pages.set(s.paymentInvoiceId!, {
      status: 'paid',
      amountPiasters: 10000,
      currency: null,
      merchantOrderId: `c_${s.id}`,
    });
    return s;
  }

  it.each([false, true])(
    'a paid guest checkout is never added to an account just because the email matches (verified: %s)',
    async (verified) => {
      const holder = await createUser({ email: 'match@test.invalid' });
      if (verified)
        await prisma.user.update({ where: { id: holder.id }, data: { emailVerifiedAt: new Date() } });
      const s = await legacyCheckout('match@test.invalid');
      expect(
        (await signedWebhook({ sessionToken: s.paymentInvoiceId, merchantOrderId: `c_${s.id}` })).status,
      ).toBe(200);
      expect(await prisma.order.count({ where: { userId: holder.id } })).toBe(0);
      const held = await prisma.checkoutSession.findUniqueOrThrow({ where: { id: s.id } });
      expect(held.paidAt).not.toBeNull(); // kept for support, never retried into the account
      expect(held.orderId).toBeNull();
    },
  );

  it('a paid guest checkout with no account yet still becomes its own account and order', async () => {
    const s = await legacyCheckout('fresh@test.invalid');
    await signedWebhook({ sessionToken: s.paymentInvoiceId, merchantOrderId: `c_${s.id}` });
    const user = await prisma.user.findUniqueOrThrow({ where: { email: 'fresh@test.invalid' } });
    expect(await prisma.order.count({ where: { userId: user.id, status: 'PAID' } })).toBe(1);
  });

  it('gift card codes reach only their buyer (verified or not), never another customer', async () => {
    const buyer = await register('buyer@test.invalid', 'Buyer-Pass-12', '+201022222222');
    const order = await createOrder({
      userId: buyer.body.user.id,
      zoneId,
      status: 'COMPLETED',
      deliveredCodes: [sealCode('GIFT-1234-5678')],
    });
    const mine = await http('get', `/api/v1/orders/me/${order.id}`, { token: buyer.body.accessToken });
    expect(mine.status).toBe(200);
    expect(mine.body.codes).toEqual(['GIFT-1234-5678']);

    const other = await register('other@test.invalid', 'Other-Pass-123', '+201033333333');
    const theirs = await http('get', `/api/v1/orders/me/${order.id}`, { token: other.body.accessToken });
    expect(theirs.status).toBe(404);
    expect(JSON.stringify(theirs.body)).not.toContain('GIFT-1234');
    const list = await http('get', '/api/v1/orders/me', { token: other.body.accessToken });
    expect(list.body.data).toHaveLength(0);
  });
});
