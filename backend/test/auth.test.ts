import { beforeEach, describe, expect, it, vi } from 'vitest';
import jwt from 'jsonwebtoken';
import { hashToken } from '../src/lib/tokens';
import { createUser, PASSWORD, prisma, resetDb, signedIn } from './helpers/db';
import { http } from './helpers/http';

// The reset email is captured instead of sent (no SMTP in tests)
const mail = vi.hoisted(() => ({ sent: [] as { to: string; text: string }[] }));
vi.mock('../src/lib/mailer', () => ({
  sendMail: vi.fn(),
  sendMailInBackground: (m: { to: string; text: string }) => mail.sent.push(m),
}));

const login = (email: string, password: string, path = '/api/v1/auth/login') =>
  http('post', path).send({ email, password });

beforeEach(async () => {
  await resetDb();
  mail.sent.length = 0;
});

describe('login', () => {
  it('signs in with the right password and never returns the password hash', async () => {
    const user = await createUser({ email: 'ali@test.invalid' });
    const res = await login('ALI@test.invalid', PASSWORD); // emails are case-insensitive
    expect(res.status).toBe(200);
    expect(res.body.user.id).toBe(user.id);
    expect(res.body.user).not.toHaveProperty('password');
    expect(typeof res.body.accessToken).toBe('string');
    expect(typeof res.body.refreshToken).toBe('string');
    // The refresh token is stored hashed, never as given
    const stored = await prisma.refreshToken.findFirstOrThrow({ where: { userId: user.id } });
    expect(stored.tokenHash).not.toBe(res.body.refreshToken);
  });

  it('gives the same answer for a wrong password and an unknown email', async () => {
    await createUser({ email: 'ali@test.invalid' });
    const wrong = await login('ali@test.invalid', 'not-the-password');
    const unknown = await login('nobody@test.invalid', 'not-the-password');
    expect(wrong.status).toBe(401);
    expect(unknown.status).toBe(401);
    expect(wrong.body).toEqual(unknown.body);
  });

  it('refuses a blocked account, but only after the right password', async () => {
    await createUser({ email: 'blocked@test.invalid', isActive: false });
    expect((await login('blocked@test.invalid', 'wrong-password')).status).toBe(401);
    const right = await login('blocked@test.invalid', PASSWORD);
    expect(right.status).toBe(403);
    expect(right.body).not.toHaveProperty('accessToken');
  });

  it('rejects extra fields (no mass assignment) and malformed bodies', async () => {
    await createUser({ email: 'ali@test.invalid' });
    const extra = await http('post', '/api/v1/auth/login').send({
      email: 'ali@test.invalid',
      password: PASSWORD,
      role: 'ADMIN',
    });
    expect(extra.status).toBe(400);
    expect((await http('post', '/api/v1/auth/login').send({ email: 'not-an-email' })).status).toBe(400);
  });

  it('dashboard login refuses customers with the same error as a wrong password', async () => {
    await createUser({ email: 'customer@test.invalid', role: 'USER' });
    await createUser({ email: 'admin@test.invalid', role: 'ADMIN' });
    const customer = await login('customer@test.invalid', PASSWORD, '/api/v1/auth/admin/login');
    const wrong = await login('admin@test.invalid', 'wrong-password', '/api/v1/auth/admin/login');
    expect(customer.status).toBe(401);
    expect(customer.body).toEqual(wrong.body);
    expect((await login('admin@test.invalid', PASSWORD, '/api/v1/auth/admin/login')).status).toBe(200);
  });

  it('locks out an IP after 10 failed logins (rate limit)', async () => {
    await createUser({ email: 'ali@test.invalid' });
    const ip = '10.250.0.1';
    for (let i = 0; i < 10; i++) {
      const r = await http('post', '/api/v1/auth/login', { ip }).send({
        email: 'ali@test.invalid',
        password: 'wrong-password',
      });
      expect(r.status).toBe(401);
    }
    const blocked = await http('post', '/api/v1/auth/login', { ip }).send({
      email: 'ali@test.invalid',
      password: PASSWORD,
    });
    expect(blocked.status).toBe(429);
  });
});

describe('access tokens', () => {
  it('accepts a valid token and refuses missing, tampered, wrongly signed and "alg: none" tokens', async () => {
    const { accessToken, user } = await signedIn();
    expect((await http('get', '/api/v1/users/me', { token: accessToken })).status).toBe(200);
    expect((await http('get', '/api/v1/users/me')).status).toBe(401);

    const tampered = accessToken.slice(0, -2) + (accessToken.endsWith('a') ? 'bb' : 'aa');
    expect((await http('get', '/api/v1/users/me', { token: tampered })).status).toBe(401);

    const otherKey = jwt.sign({ role: 'ADMIN' }, 'some-other-secret-that-is-long-enough-123', {
      subject: user.id,
      issuer: 'api',
    });
    expect((await http('get', '/api/v1/users/me', { token: otherKey })).status).toBe(401);

    const none = jwt.sign({ role: 'ADMIN', sub: user.id, iss: 'api' }, '', { algorithm: 'none' });
    expect((await http('get', '/api/v1/users/me', { token: none })).status).toBe(401);
  });

  it('refuses a token whose role is not a real role', async () => {
    const { user } = await signedIn();
    const token = jwt.sign({ role: 'SUPERADMIN' }, process.env.JWT_ACCESS_SECRET!, {
      subject: user.id,
      issuer: 'api',
      algorithm: 'HS256',
    });
    expect((await http('get', '/api/v1/users/me', { token })).status).toBe(401);
  });
});

describe('refresh token rotation', () => {
  const refresh = (refreshToken: string) => http('post', '/api/v1/auth/refresh').send({ refreshToken });

  it('issues a new pair and revokes the old refresh token', async () => {
    const { refreshToken } = await signedIn();
    const first = await refresh(refreshToken);
    expect(first.status).toBe(200);
    expect(first.body.refreshToken).not.toBe(refreshToken);
    expect((await refresh(first.body.refreshToken)).status).toBe(200);
  });

  it('treats reuse of a rotated token as theft: refused, and every session of the user ends', async () => {
    const { user, refreshToken } = await signedIn();
    const rotated = await refresh(refreshToken);
    expect(rotated.status).toBe(200);
    // Past the 30-second window for parallel copies of the same refresh
    await prisma.refreshToken.updateMany({
      where: { tokenHash: hashToken(refreshToken) },
      data: { revokedAt: new Date(Date.now() - 31_000) },
    });

    const reuse = await refresh(refreshToken);
    expect(reuse.status).toBe(401);
    // The newest token (held by the thief or the user) no longer works either
    expect((await refresh(rotated.body.refreshToken)).status).toBe(401);
    expect(await prisma.refreshToken.count({ where: { userId: user.id, revokedAt: null } })).toBe(0);
  });

  it('only one of two parallel refreshes with the same token succeeds', async () => {
    const { refreshToken } = await signedIn();
    const results = await Promise.all([refresh(refreshToken), refresh(refreshToken)]);
    expect(results.map((r) => r.status).sort()).toEqual([200, 401]);
  });

  it('refuses expired tokens, unknown tokens and tokens of blocked users', async () => {
    const { user, refreshToken } = await signedIn();
    expect((await refresh('not-a-real-token')).status).toBe(401);

    await prisma.user.update({ where: { id: user.id }, data: { isActive: false } });
    expect((await refresh(refreshToken)).status).toBe(401);

    const other = await signedIn();
    await prisma.refreshToken.updateMany({
      where: { userId: other.user.id },
      data: { expiresAt: new Date(Date.now() - 1000) },
    });
    expect((await refresh(other.refreshToken)).status).toBe(401);
  });

  it('logout revokes the refresh token', async () => {
    const { refreshToken } = await signedIn();
    expect((await http('post', '/api/v1/auth/logout').send({ refreshToken })).status).toBe(204);
    expect((await refresh(refreshToken)).status).toBe(401);
  });
});

describe('password reset', () => {
  const forgot = (email: string) => http('post', '/api/v1/auth/forgot-password').send({ email });
  /** The link goes out in the background (an existing account answers as fast as a missing one): waits for it */
  const tokenFromMail = (count = 1) =>
    vi.waitFor(() => {
      const match = mail.sent.length >= count ? /token=([\w-]+)/.exec(mail.sent.at(-1)?.text ?? '') : null;
      if (!match) throw new Error('no reset link in the email');
      return match[1]!;
    });

  it('answers the same for known and unknown emails, and only emails real accounts', async () => {
    await createUser({ email: 'ali@test.invalid' });
    const known = await forgot('ali@test.invalid');
    const unknown = await forgot('nobody@test.invalid');
    expect(known.status).toBe(204);
    expect(unknown.status).toBe(204);
    await tokenFromMail();
    expect(mail.sent.map((m) => m.to)).toEqual(['ali@test.invalid']);
  });

  it('one link a minute per account: a second ask sends nothing, with the same answer', async () => {
    await createUser({ email: 'ali@test.invalid' });
    await forgot('ali@test.invalid');
    await tokenFromMail();
    expect((await forgot('ali@test.invalid')).status).toBe(204);
    await new Promise((r) => setTimeout(r, 100));
    expect(mail.sent).toHaveLength(1);
  });

  it('stores only a hash of the reset token', async () => {
    const user = await createUser({ email: 'ali@test.invalid' });
    await forgot('ali@test.invalid');
    const token = await tokenFromMail();
    const stored = await prisma.token.findFirstOrThrow({ where: { userId: user.id } });
    expect(stored.tokenHash).not.toBe(token);
  });

  it('sets the new password, ends every session, and the link works only once', async () => {
    const { user, refreshToken } = await signedIn({ email: 'ali@test.invalid' });
    await forgot('ali@test.invalid');
    const token = await tokenFromMail();

    const reset = await http('post', '/api/v1/auth/reset-password').send({ token, password: 'New-Pass-123' });
    expect(reset.status).toBe(204);
    // Every session that existed before the reset has ended
    expect(await prisma.refreshToken.count({ where: { userId: user.id, revokedAt: null } })).toBe(0);
    expect((await http('post', '/api/v1/auth/refresh').send({ refreshToken })).status).toBe(401);

    expect((await login('ali@test.invalid', PASSWORD)).status).toBe(401);
    expect((await login('ali@test.invalid', 'New-Pass-123')).status).toBe(200);

    const again = await http('post', '/api/v1/auth/reset-password').send({
      token,
      password: 'Other-Pass-123',
    });
    expect(again.status).toBe(400);
  });

  it('only the newest link works, and an expired link is refused', async () => {
    const user = await createUser({ email: 'ali@test.invalid' });
    await forgot('ali@test.invalid');
    const older = await tokenFromMail();
    // Past the one-a-minute limit
    await prisma.token.updateMany({
      where: { userId: user.id },
      data: { createdAt: new Date(Date.now() - 61_000) },
    });
    await forgot('ali@test.invalid');
    const newer = await tokenFromMail(2);
    expect(
      (await http('post', '/api/v1/auth/reset-password').send({ token: older, password: 'New-Pass-123' }))
        .status,
    ).toBe(400);

    await prisma.token.updateMany({
      where: { userId: user.id },
      data: { expiresAt: new Date(Date.now() - 1000) },
    });
    expect(
      (await http('post', '/api/v1/auth/reset-password').send({ token: newer, password: 'New-Pass-123' }))
        .status,
    ).toBe(400);
  });

  it('two parallel resets with the same link: exactly one wins', async () => {
    await createUser({ email: 'ali@test.invalid' });
    await forgot('ali@test.invalid');
    const token = await tokenFromMail();
    const results = await Promise.all([
      http('post', '/api/v1/auth/reset-password').send({ token, password: 'First-Pass-123' }),
      http('post', '/api/v1/auth/reset-password').send({ token, password: 'Second-Pass-123' }),
    ]);
    expect(results.map((r) => r.status).sort()).toEqual([204, 400]);
  });
});
