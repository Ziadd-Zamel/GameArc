import { recordActivity } from '../../lib/activity';
import jwt, { type SignOptions } from 'jsonwebtoken';
import { TokenType, type Role } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import { env } from '../../config/env';
import { can } from '../../config/roles';
import { generateToken, hashToken } from '../../lib/tokens';
import { getDummyHash, hashPassword, verifyPassword } from '../../lib/password';
import { sendMailInBackground } from '../../lib/mailer';
import { resetPasswordEmail } from '../../lib/emails/reset-password';
import { ApiError } from '../../utils/api-error';
import { getSettings } from '../settings/settings.service';
import { publicUserSelect } from '../users/users.service';
import type { LoginBody, RegisterBody, SendRegisterOtpBody, Locale } from './auth.schema';
import { consumeOtp, sendOtp } from './otp.service';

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

export async function issueTokens(user: TokenSubject) {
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

/** Neither the email nor the phone may have an account yet */
export async function assertNewCustomer(email: string, phone: string) {
  const [byEmail, byPhone] = await Promise.all([
    prisma.user.findUnique({ where: { email }, select: { id: true } }),
    prisma.user.findUnique({ where: { phone }, select: { id: true } }),
  ]);
  if (byEmail) throw ApiError.conflict('This email already has an account. Log in instead');
  if (byPhone) throw ApiError.conflict('This phone number already has an account. Log in instead');
}

/**
 * The sign-up SMS code, when the store asks for one (requirePhoneOtp): checked and used up.
 * Returns whether the phone is now verified (false with the code switched off).
 */
export async function useSignUpCode(phone: string, otp: string | undefined) {
  if (!(await getSettings()).requirePhoneOtp) return false;
  if (!otp) throw ApiError.badRequest('Enter the code we sent to your phone');
  await consumeOtp(phone, 'REGISTER', otp);
  return true;
}

/** Customers sign up in Egypt: its zone must be on */
export async function egyptZoneId() {
  const zone = await prisma.zone.findUnique({ where: { code: 'EG' }, select: { id: true, isActive: true } });
  if (!zone?.isActive) throw new ApiError(503, 'Sign-up is closed for now');
  return zone.id;
}

/**
 * Sign-up step 1: checks the details and texts a code. Saves nothing but the code.
 * With the code switched off (requirePhoneOtp) it only checks the details: { otpRequired: false }, no SMS.
 */
export async function sendRegisterOtp(input: SendRegisterOtpBody) {
  await assertNewCustomer(input.email, input.phone);
  await egyptZoneId();
  if (!(await getSettings()).requirePhoneOtp) return { phone: input.phone, otpRequired: false };
  return { ...(await sendOtp(input.phone, 'REGISTER')), otpRequired: true };
}

/**
 * Sign-up step 2: the details again, plus the code when the store asks for it. Creates the account and signs in.
 * The phone is verified only by a code: with the code switched off it's saved unverified.
 */
export async function register(input: RegisterBody) {
  await assertNewCustomer(input.email, input.phone);
  const zoneId = await egyptZoneId();
  const isPhoneVerified = await useSignUpCode(input.phone, input.otp);

  const user = await prisma.user.create({
    data: {
      name: input.name,
      email: input.email,
      phone: input.phone,
      password: await hashPassword(input.password),
      zoneId,
      isPhoneVerified,
    },
    select: publicUserSelect,
  });
  recordActivity({
    area: 'CUSTOMER',
    action: 'customer.registered',
    message: `New customer registered: ${user.email}`,
    actorId: user.id,
    target: { type: 'user', id: user.id, label: user.email },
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
  let user: Awaited<ReturnType<typeof verifyCredentials>>;
  try {
    user = await verifyCredentials(input, true);
  } catch (err) {
    recordActivity({
      area: 'ACCOUNT',
      action: 'account.login_failed',
      level: 'WARNING',
      message: `Failed dashboard login for ${input.email}`,
      actorId: null,
    });
    throw err;
  }
  recordActivity({
    area: 'ACCOUNT',
    action: 'account.login',
    message: 'Logged in to the dashboard',
    actorId: user.id,
    target: { type: 'user', id: user.id, label: user.email },
  });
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
export async function forgotPassword(email: string, locale: Locale) {
  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, email: true, name: true },
  });
  if (!user) return;

  const token = await createOneTimeToken(
    user.id,
    TokenType.RESET_PASSWORD,
    env.RESET_PASSWORD_EXPIRES_MINUTES * 60 * 1000,
  );
  sendMailInBackground(
    resetPasswordEmail({
      to: user.email,
      name: user.name,
      url: `${env.APP_URL}/${locale}/reset-password?token=${token}`,
      locale,
      minutes: env.RESET_PASSWORD_EXPIRES_MINUTES,
    }),
  );
}

export async function resetPassword(token: string, newPassword: string) {
  const userId = await consumeOneTimeToken(token, TokenType.RESET_PASSWORD);
  await prisma.user.update({ where: { id: userId }, data: { password: await hashPassword(newPassword) } });
  await revokeAllSessions(userId);
}
