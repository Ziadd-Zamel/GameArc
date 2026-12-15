import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createHash } from 'node:crypto';
import jwt, { type JwtPayload } from 'jsonwebtoken';
import { generateToken, hashToken } from '../src/lib/tokens';
import { createUser, PASSWORD, prisma, resetDb, signedIn } from './helpers/db';
import { http } from './helpers/http';

// No SMTP in tests: emails (reset links) are captured
const mail = vi.hoisted(() => ({ sent: [] as { to: string; text: string }[] }));
vi.mock('../src/lib/mailer', () => ({
  sendMail: vi.fn(),
  sendMailInBackground: (m: { to: string; text: string }) => mail.sent.push(m),
}));

const SECRET = process.env.JWT_ACCESS_SECRET!;
const DAY_S = 24 * 60 * 60;
const DAY_MS = DAY_S * 1000;

const decode = (token: string) => jwt.decode(token) as JwtPayload;
const me = (token: string) => http('get', '/api/v1/users/me', { token });
const refresh = (refreshToken: string) => http('post', '/api/v1/auth/refresh').send({ refreshToken });
const login = (email: string, path = '/api/v1/auth/login') =>
  http('post', path).send({ email, password: PASSWORD });

/** How long a refresh token lives from now (the app's clock, which the tests may move) */
async function refreshLifetimeMs(refreshToken: string) {
  const row = await prisma.refreshToken.findUniqueOrThrow({
    where: { tokenHash: createHash('sha256').update(refreshToken).digest('hex') },
  });
  return row.expiresAt.getTime() - Date.now();
}

beforeEach(async () => {
  await resetDb();
  mail.sent.length = 0;
});

describe('customer token lifetimes', () => {
  it('a USER access token lives exactly 7 days and its refresh token 15 days', async () => {
    const user = await createUser({ email: 'life@test.invalid' });
    const res = await login(user.email);
    expect(res.status).toBe(200);
    const payload = decode(res.body.accessToken);
    expect(payload.exp! - payload.iat!).toBe(7 * DAY_S);
    expect(payload.sub).toBe(user.id);
    expect(typeof payload.sid).toBe('string');
    // Stored expiry: created now + 15 days (a few ms of slack for the insert)
    const life = await refreshLifetimeMs(res.body.refreshToken);
    expect(Math.abs(life - 15 * DAY_MS)).toBeLessThan(2000);
  });

  it('every refresh issues another 7-day access token and another 15-day refresh token, in the same session', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    try {
      const { refreshToken, accessToken } = await signedIn();
      // Ten days later: the first access token has expired, the refresh token still works
      vi.setSystemTime(Date.now() + 10 * DAY_MS);
      const res = await refresh(refreshToken);
      expect(res.status).toBe(200);
      const payload = decode(res.body.accessToken);
      expect(payload.exp! - payload.iat!).toBe(7 * DAY_S);
      expect(payload.iat! * 1000).toBeGreaterThanOrEqual(Date.now() - 2000);
      expect(payload.sid).toBe(decode(accessToken).sid);
      const life = await refreshLifetimeMs(res.body.refreshToken);
      expect(Math.abs(life - 15 * DAY_MS)).toBeLessThan(2000);
    } finally {
      vi.useRealTimers();
    }
  });

  it('a session that keeps refreshing stays signed in; one left past 15 days must log in again', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    try {
      let { refreshToken } = await signedIn();
      for (let i = 0; i < 3; i++) {
        vi.setSystemTime(Date.now() + 14 * DAY_MS);
        const res = await refresh(refreshToken);
        expect(res.status).toBe(200);
        refreshToken = res.body.refreshToken;
      }
      vi.setSystemTime(Date.now() + 16 * DAY_MS);
      expect((await refresh(refreshToken)).status).toBe(401);
    } finally {
      vi.useRealTimers();
    }
  });

  it('an expired access token is refused', async () => {
    const { user, accessToken } = await signedIn();
    const expired = jwt.sign(
      { role: 'USER', sid: decode(accessToken).sid, exp: Math.floor(Date.now() / 1000) - 10 },
      SECRET,
      { algorithm: 'HS256', subject: user.id, issuer: 'api' },
    );
    expect((await me(expired)).status).toBe(401);
    expect((await me(accessToken)).status).toBe(200);
  });
});

describe('administrator tokens keep the short policy', () => {
  it('an ADMIN gets a 15-minute access token and a 7-day refresh token, also after refresh', async () => {
    const admin = await createUser({ role: 'ADMIN', email: 'staff@test.invalid' });
    const res = await login(admin.email, '/api/v1/auth/admin/login');
    expect(res.status).toBe(200);
    const payload = decode(res.body.accessToken);
    expect(payload.exp! - payload.iat!).toBe(15 * 60);
    expect(Math.abs((await refreshLifetimeMs(res.body.refreshToken)) - 7 * DAY_MS)).toBeLessThan(2000);

    const next = await refresh(res.body.refreshToken);
    expect(next.status).toBe(200);
    expect(decode(next.body.accessToken).exp! - decode(next.body.accessToken).iat!).toBe(15 * 60);
    expect(Math.abs((await refreshLifetimeMs(next.body.refreshToken)) - 7 * DAY_MS)).toBeLessThan(2000);
  });

  it('the lifetime follows the role stored on the server, never the request', async () => {
    const user = await createUser({ email: 'pick@test.invalid' });
    const res = await http('post', '/api/v1/auth/login').send({
      email: user.email,
      password: PASSWORD,
      role: 'ADMIN',
      expiresIn: '365d',
    });
    expect(res.status).toBe(400); // strict body: extra fields refused
    const reg = await http('post', '/api/v1/auth/refresh').send({ refreshToken: 'x', expiresIn: '365d' });
    expect(reg.status).toBe(400);
  });
});

describe('server-side session checks on every request', () => {
  it('a token without a session id (issued before sessions) is refused', async () => {
    const user = await createUser();
    const legacy = jwt.sign({ role: 'USER' }, SECRET, {
      algorithm: 'HS256',
      subject: user.id,
      issuer: 'api',
      expiresIn: '7d',
    });
    expect((await me(legacy)).status).toBe(401);
  });

  it('a token naming another user’s session is refused', async () => {
    const a = await signedIn();
    const b = await signedIn();
    const forged = jwt.sign({ role: 'USER', sid: decode(b.accessToken).sid }, SECRET, {
      algorithm: 'HS256',
      subject: a.user.id,
      issuer: 'api',
      expiresIn: '7d',
    });
    expect((await me(forged)).status).toBe(401);
  });

  it('a legacy refresh token (no session) still works once and moves into a session', async () => {
    const user = await createUser();
    const old = generateToken(48);
    await prisma.refreshToken.create({
      data: { tokenHash: hashToken(old), userId: user.id, expiresAt: new Date(Date.now() + DAY_MS) },
    });
    const res = await refresh(old);
    expect(res.status).toBe(200);
    expect((await me(res.body.accessToken)).status).toBe(200);
    expect((await refresh(old)).status).toBe(401); // rotated: reuse
  });
});

describe('logout', () => {
  it('logout ends this device at once: its access token and refresh token stop working, other devices stay', async () => {
    const user = await createUser({ email: 'two@test.invalid' });
    const phone = (await login(user.email)).body;
    const laptop = (await login(user.email)).body;
    expect(
      (await http('post', '/api/v1/auth/logout').send({ refreshToken: phone.refreshToken })).status,
    ).toBe(204);
    expect((await me(phone.accessToken)).status).toBe(401);
    expect((await refresh(phone.refreshToken)).status).toBe(401);
    expect((await me(laptop.accessToken)).status).toBe(200);
    expect((await refresh(laptop.refreshToken)).status).toBe(200);
  });

  it('logout from all devices ends every session, access tokens included', async () => {
    const user = await createUser({ email: 'all@test.invalid' });
    const a = (await login(user.email)).body;
    const b = (await login(user.email)).body;
    expect((await http('post', '/api/v1/auth/logout-all', { token: a.accessToken })).status).toBe(204);
    for (const s of [a, b]) {
      expect((await me(s.accessToken)).status).toBe(401);
      expect((await refresh(s.refreshToken)).status).toBe(401);
    }
  });
});

describe('blocked accounts lose access at once', () => {
  async function blockAs(admin: { accessToken: string }, userId: string, isActive: boolean) {
    return http('patch', `/api/v1/users/${userId}`, { token: admin.accessToken }).send({ isActive });
  }

  it('blocking refuses the very next request with an unexpired token, and refresh and login', async () => {
    const admin = await signedIn({ role: 'ADMIN' });
    const user = await createUser({ email: 'blocked@test.invalid' });
    const s = (await login(user.email)).body;
    expect((await me(s.accessToken)).status).toBe(200);

    expect((await blockAs(admin, user.id, false)).status).toBe(200);
    expect((await me(s.accessToken)).status).toBe(401);
    expect((await http('get', '/api/v1/orders/me', { token: s.accessToken })).status).toBe(401);
    expect((await refresh(s.refreshToken)).status).toBe(401);
    expect((await login(user.email)).status).toBe(403);
  });

  it('unblocking does not bring the old sessions back: the user signs in again', async () => {
    const admin = await signedIn({ role: 'ADMIN' });
    const user = await createUser({ email: 'unblock@test.invalid' });
    const s = (await login(user.email)).body;
    await blockAs(admin, user.id, false);
    await blockAs(admin, user.id, true);
    expect((await me(s.accessToken)).status).toBe(401);
    expect((await refresh(s.refreshToken)).status).toBe(401);
    const fresh = await login(user.email);
    expect(fresh.status).toBe(200);
    expect((await me(fresh.body.accessToken)).status).toBe(200);
  });

  it('a blocked administrator loses the dashboard at once too', async () => {
    const owner = await signedIn({ role: 'ADMIN' });
    const other = await signedIn({ role: 'ADMIN' });
    expect((await http('get', '/api/v1/users', { token: other.accessToken })).status).toBe(200);
    await blockAs(owner, other.user.id, false);
    expect((await http('get', '/api/v1/users', { token: other.accessToken })).status).toBe(401);
  });

  it('a role change ends the sessions: the old token keeps neither the old nor the new role', async () => {
    const owner = await signedIn({ role: 'ADMIN' });
    const staff = await signedIn({ role: 'ADMIN' });
    const res = await http('patch', `/api/v1/users/${staff.user.id}`, { token: owner.accessToken }).send({
      role: 'USER',
    });
    expect(res.status).toBe(200);
    expect((await http('get', '/api/v1/users', { token: staff.accessToken })).status).toBe(401);
    expect((await me(staff.accessToken)).status).toBe(401);
  });

  it('a deleted account’s tokens stop working', async () => {
    const owner = await signedIn({ role: 'ADMIN' });
    const user = await signedIn();
    expect((await http('delete', `/api/v1/users/${user.user.id}`, { token: owner.accessToken })).status).toBe(
      204,
    );
    expect((await me(user.accessToken)).status).toBe(401);
    expect((await refresh(user.refreshToken)).status).toBe(401);
  });
});

describe('password changes end old sessions', () => {
  it('a password reset by link ends every session, access tokens included', async () => {
    const user = await createUser({ email: 'reset@test.invalid' });
    const s = (await login(user.email)).body;
    await http('post', '/api/v1/auth/forgot-password').send({ email: user.email });
    // The link goes out in the background
    await vi.waitFor(() => expect(mail.sent).toHaveLength(1));
    const token = new URL(/https?:\/\/\S+/.exec(mail.sent[0]!.text)![0]).searchParams.get('token')!;
    expect(
      (await http('post', '/api/v1/auth/reset-password').send({ token, password: 'New-Password-1' })).status,
    ).toBe(204);
    expect((await me(s.accessToken)).status).toBe(401);
    expect((await refresh(s.refreshToken)).status).toBe(401);
  });

  it('changing the password ends every session', async () => {
    const s = await signedIn();
    const res = await http('post', '/api/v1/users/me/password', { token: s.accessToken }).send({
      currentPassword: PASSWORD,
      newPassword: 'Another-Password-2',
    });
    expect(res.status).toBeLessThan(300);
    expect((await me(s.accessToken)).status).toBe(401);
  });
});

describe('refresh rotation under load', () => {
  it('concurrent refreshes with the same token: exactly one succeeds, the copies are refused without logging out', async () => {
    const user = await createUser({ email: 'tabs@test.invalid' });
    const other = (await login(user.email)).body;
    const { refreshToken } = (await login(user.email)).body;
    const results = await Promise.all(Array.from({ length: 4 }, () => refresh(refreshToken)));
    const won = results.filter((r) => r.status === 200);
    expect(won).toHaveLength(1);
    for (const r of results.filter((x) => x.status !== 200)) {
      expect(r.status).toBe(401);
      expect(r.body.error.details).toEqual({ code: 'REFRESH_RACE' });
    }
    // Nothing was ended: the winner's tokens and the other device keep working
    expect((await me(won[0]!.body.accessToken)).status).toBe(200);
    expect((await refresh(won[0]!.body.refreshToken)).status).toBe(200);
    expect((await me(other.accessToken)).status).toBe(200);
    expect(await prisma.activityLog.count({ where: { action: 'account.token_reuse' } })).toBe(0);
  });

  it('a copy sent seconds after the refresh is refused the same way, and issues nothing', async () => {
    const { refreshToken } = await signedIn();
    const first = await refresh(refreshToken);
    expect(first.status).toBe(200);
    const tokensBefore = await prisma.refreshToken.count();
    const late = await refresh(refreshToken);
    expect(late.status).toBe(401);
    expect(late.body.error.details).toEqual({ code: 'REFRESH_RACE' });
    expect(await prisma.refreshToken.count()).toBe(tokensBefore);
    expect((await me(first.body.accessToken)).status).toBe(200);
  });

  it('after logout the old refresh token is simply invalid, even seconds later', async () => {
    const { refreshToken } = await signedIn();
    const rotated = (await refresh(refreshToken)).body;
    await http('post', '/api/v1/auth/logout').send({ refreshToken: rotated.refreshToken });
    const res = await refresh(refreshToken);
    expect(res.status).toBe(401);
    expect(res.body.error.details).toBeUndefined();
  });

  it('reuse of a rotated token ends the session family and every other session', async () => {
    const user = await createUser({ email: 'reuse@test.invalid' });
    const a = (await login(user.email)).body;
    const b = (await login(user.email)).body;
    const rotated = (await refresh(a.refreshToken)).body;
    // Past the 30-second window for parallel copies: this is theft, not a second tab
    await prisma.refreshToken.updateMany({
      where: { tokenHash: hashToken(a.refreshToken) },
      data: { revokedAt: new Date(Date.now() - 31_000) },
    });
    const reuse = await refresh(a.refreshToken);
    expect(reuse.status).toBe(401);
    expect(reuse.body.error.message).toMatch(/reuse detected/);
    expect((await me(rotated.accessToken)).status).toBe(401);
    expect((await me(b.accessToken)).status).toBe(401);
  });
});
