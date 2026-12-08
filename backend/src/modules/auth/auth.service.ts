import jwt, { type SignOptions } from 'jsonwebtoken';
import { TokenType, type Role } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import { env } from '../../config/env';
import { can } from '../../config/roles';
import { generateToken, hashToken } from '../../lib/tokens';
import { getDummyHash, hashPassword, verifyPassword } from '../../lib/password';
import { sendMailInBackground } from '../../lib/mailer';
import { ApiError } from '../../utils/api-error';
import { publicUserSelect } from '../users/users.service';
import type { LoginBody, RegisterBody } from './auth.schema';

type TokenSubject = { id: string; role: Role };

const DAY_MS = 24 * 60 * 60 * 1000;

function signAccessToken(user: TokenSubject) {
  return jwt.sign({ role: user.role }, env.JWT_ACCESS_SECRET, {
    algorithm: 'HS256',
    subject: user.id,
    issuer: env.JWT_ISSUER,
    expiresIn: env.JWT_ACCESS_EXPIRES_IN as SignOptions['expiresIn'],
  });
}

async function issueTokens(user: TokenSubject) {
  const refreshToken = generateToken(48);
  await prisma.refreshToken.create({
    data: {
      tokenHash: hashToken(refreshToken),
      userId: user.id,
      expiresAt: new Date(Date.now() + env.REFRESH_TOKEN_EXPIRES_DAYS * DAY_MS),
    },
  });
  return { accessToken: signAccessToken(user), refreshToken };
}

/** Revoke every active session of a user (password change/reset, token theft). */
export async function revokeAllSessions(userId: string) {
  await prisma.refreshToken.updateMany({
    where: { userId, revokedAt: null },
    data: { revokedAt: new Date() },
  });
}

// ---------- single-use tokens (reset password) ----------

async function createOneTimeToken(userId: string, type: TokenType, ttlMs: number) {
  const token = generateToken();
  await prisma.$transaction([
    prisma.token.deleteMany({ where: { userId, type, usedAt: null } }), // only the newest link works
    prisma.token.create({
      data: { tokenHash: hashToken(token), type, userId, expiresAt: new Date(Date.now() + ttlMs) },
    }),
  ]);
  return token;
}

/** Atomically marks the token as used and returns its user id. */
async function consumeOneTimeToken(token: string, type: TokenType) {
  const invalid = ApiError.badRequest('Invalid or expired token');
  const record = await prisma.token.findUnique({ where: { tokenHash: hashToken(token) } });
  if (!record || record.type !== type || record.usedAt || record.expiresAt < new Date()) throw invalid;

  // updateMany with usedAt: null makes this race-safe: two parallel requests can't both use it
  const { count } = await prisma.token.updateMany({
    where: { id: record.id, usedAt: null },
    data: { usedAt: new Date() },
  });
  if (count !== 1) throw invalid;
  return record.userId;
}

// ---------- public API ----------

export async function register(input: RegisterBody) {
  const exists = await prisma.user.findUnique({ where: { email: input.email }, select: { id: true } });
  if (exists) throw ApiError.conflict('Email already registered');

  const user = await prisma.user.create({
    data: { ...input, password: await hashPassword(input.password) },
    select: publicUserSelect,
  });

  return { user, ...(await issueTokens(user)) };
}

async function verifyCredentials({ email, password }: LoginBody, adminOnly: boolean) {
  const user = await prisma.user.findUnique({
    where: { email },
    select: { ...publicUserSelect, password: true },
  });

  // Same work and same error whether the email exists or not.
  // A customer trying the admin login gets the same error too, so it can't be used to find staff accounts.
  const valid = await verifyPassword(password, user?.password ?? (await getDummyHash()));
  if (!user || !valid || (adminOnly && !can(user.role, 'admin:access'))) {
    throw ApiError.unauthorized('Invalid email or password');
  }
  // Only reached with the right password, so this reveals nothing to an attacker
  if (!user.isActive) throw ApiError.forbidden('Account is disabled');

  const { password: _password, ...publicUser } = user;
  return publicUser;
}

export async function login(input: LoginBody) {
  const user = await verifyCredentials(input, false);
  return { user, ...(await issueTokens(user)) };
}

/** Dashboard login. The SMS OTP step will be added here: return an OTP challenge instead of tokens. */
export async function adminLogin(input: LoginBody) {
  const user = await verifyCredentials(input, true);
  return { user, ...(await issueTokens(user)) };
}

/** Rotation: every refresh revokes the old token and issues a new pair. */
export async function refresh(refreshToken: string) {
  const stored = await prisma.refreshToken.findUnique({
    where: { tokenHash: hashToken(refreshToken) },
    include: { user: { select: { id: true, role: true, isActive: true } } },
  });

  if (!stored || stored.expiresAt < new Date() || !stored.user.isActive) {
    throw ApiError.unauthorized('Invalid refresh token');
  }

  // A revoked token being used again means it was stolen: end every session of this user
  if (stored.revokedAt) {
    await revokeAllSessions(stored.userId);
    throw ApiError.unauthorized('Refresh token reuse detected');
  }

  const { count } = await prisma.refreshToken.updateMany({
    where: { id: stored.id, revokedAt: null },
    data: { revokedAt: new Date() },
  });
  if (count !== 1) throw ApiError.unauthorized('Invalid refresh token');

  return issueTokens(stored.user);
}

export async function logout(refreshToken: string) {
  await prisma.refreshToken.updateMany({
    where: { tokenHash: hashToken(refreshToken), revokedAt: null },
    data: { revokedAt: new Date() },
  });
}

/** Always succeeds silently, so it can't be used to discover which emails exist. */
export async function forgotPassword(email: string) {
  const user = await prisma.user.findUnique({ where: { email }, select: { id: true, email: true } });
  if (!user) return;

  const token = await createOneTimeToken(
    user.id,
    TokenType.RESET_PASSWORD,
    env.RESET_PASSWORD_EXPIRES_MINUTES * 60 * 1000,
  );
  sendMailInBackground({
    to: user.email,
    subject: 'Reset your password',
    text: `Reset your password: ${env.APP_URL}/reset-password?token=${token}\nThis link expires in ${env.RESET_PASSWORD_EXPIRES_MINUTES} minutes. If you did not ask for this, ignore this email.`,
  });
}

export async function resetPassword(token: string, newPassword: string) {
  const userId = await consumeOneTimeToken(token, TokenType.RESET_PASSWORD);
  await prisma.user.update({ where: { id: userId }, data: { password: await hashPassword(newPassword) } });
  await revokeAllSessions(userId);
}
