import jwt, { type SignOptions } from 'jsonwebtoken';
import type { Prisma, Role } from '@prisma/client';
import { env } from '../../config/env';
import { prisma } from '../../lib/prisma';
import { generateToken, hashToken } from '../../lib/tokens';

/**
 * Server-side sessions. A session is one signed-in device: its refresh tokens are one rotation family and every
 * access token carries its id (`sid`). middlewares/auth checks on every request that the session is open and the
 * account active, so revoking a session or blocking an account ends access at once, on every app instance
 * (the database is the shared truth), even though a customer access token lives 7 days.
 */

type TokenSubject = { id: string; role: Role };
type Db = Prisma.TransactionClient | typeof prisma;

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * The lifetimes come from the account's role as stored on the server, never from the request.
 * Customers (USER) get the long rolling session; staff keep the short dashboard policy.
 */
export function tokenPolicy(role: Role) {
  return role === 'USER'
    ? {
        accessTtl: env.CUSTOMER_ACCESS_TOKEN_EXPIRES_IN,
        refreshDays: env.CUSTOMER_REFRESH_TOKEN_EXPIRES_DAYS,
        sessionDays: env.CUSTOMER_SESSION_MAX_DAYS,
      }
    : {
        accessTtl: env.JWT_ACCESS_EXPIRES_IN,
        refreshDays: env.REFRESH_TOKEN_EXPIRES_DAYS,
        sessionDays: env.STAFF_SESSION_MAX_DAYS,
      };
}

/** Past the longest a sign-in may last (tokenPolicy sessionDays): neither its access nor its refresh token works */
export const sessionTooOld = (session: { createdAt: Date }, role: Role) =>
  Date.now() - session.createdAt.getTime() > tokenPolicy(role).sessionDays * DAY_MS;

function signAccessToken(user: TokenSubject, sessionId: string) {
  return jwt.sign({ role: user.role, sid: sessionId }, env.JWT_ACCESS_SECRET, {
    algorithm: 'HS256',
    subject: user.id,
    issuer: env.JWT_ISSUER,
    expiresIn: tokenPolicy(user.role).accessTtl as SignOptions['expiresIn'],
  });
}

/** A new refresh token in the session, plus an access token bound to it */
async function tokensFor(user: TokenSubject, sessionId: string, db: Db = prisma) {
  const refreshToken = generateToken(48);
  await db.refreshToken.create({
    data: {
      tokenHash: hashToken(refreshToken),
      userId: user.id,
      sessionId,
      expiresAt: new Date(Date.now() + tokenPolicy(user.role).refreshDays * DAY_MS),
    },
  });
  return { accessToken: signAccessToken(user, sessionId), refreshToken };
}

/** Signs a user in on a new device: a new session and its first token pair */
export async function startSession(user: TokenSubject, db: Db = prisma) {
  const session = await db.userSession.create({ data: { userId: user.id }, select: { id: true } });
  return { sessionId: session.id, ...(await tokensFor(user, session.id, db)) };
}

/** A new session and its tokens: what every successful sign-in returns */
export async function issueTokens(user: TokenSubject) {
  const { accessToken, refreshToken } = await startSession(user);
  return { accessToken, refreshToken };
}

/** The next pair in an existing session (refresh rotation) */
export const rotateInSession = (user: TokenSubject, sessionId: string) => tokensFor(user, sessionId);

/** Ends one session: its access tokens stop working at once and its refresh tokens are revoked */
export async function revokeSession(sessionId: string) {
  const now = new Date();
  await prisma.$transaction([
    prisma.userSession.updateMany({ where: { id: sessionId, revokedAt: null }, data: { revokedAt: now } }),
    prisma.refreshToken.updateMany({ where: { sessionId, revokedAt: null }, data: { revokedAt: now } }),
  ]);
}

/**
 * Ends every session of a user (logout everywhere, block, role change, password change or reset, recovery,
 * token theft). `keep` spares one session (the one that just proved the email).
 * Pass a transaction client to make it part of a bigger change.
 */
export function revokeAllSessionsOps(userId: string, keep?: string) {
  const now = new Date();
  return [
    prisma.userSession.updateMany({
      where: { userId, revokedAt: null, ...(keep && { id: { not: keep } }) },
      data: { revokedAt: now },
    }),
    prisma.refreshToken.updateMany({
      where: {
        userId,
        revokedAt: null,
        ...(keep && { OR: [{ sessionId: null }, { sessionId: { not: keep } }] }),
      },
      data: { revokedAt: now },
    }),
  ] as const;
}

export async function revokeAllSessions(userId: string, keep?: string) {
  await prisma.$transaction([...revokeAllSessionsOps(userId, keep)]);
}

/**
 * The check behind every authenticated request: the session exists, is open, belongs to the token's user, the
 * account is active and its role is still the one in the token (a role change needs a new sign-in).
 * One primary-key lookup with the user joined.
 */
export async function sessionIsValid(sessionId: string, userId: string, role: Role) {
  const s = await prisma.userSession.findUnique({
    where: { id: sessionId },
    select: {
      userId: true,
      revokedAt: true,
      createdAt: true,
      user: { select: { isActive: true, role: true } },
    },
  });
  return (
    !!s &&
    !s.revokedAt &&
    s.userId === userId &&
    s.user.isActive &&
    s.user.role === role &&
    !sessionTooOld(s, role)
  );
}
