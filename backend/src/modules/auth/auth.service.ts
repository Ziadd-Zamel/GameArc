import { recordActivity } from '../../lib/activity';
import { Prisma, TokenType } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import { env } from '../../config/env';
import { can } from '../../config/roles';
import { logger } from '../../lib/logger';
import { generateToken, hashToken } from '../../lib/tokens';
import { getDummyHash, hashPassword, verifyPassword } from '../../lib/password';
import { sendMailInBackground } from '../../lib/mailer';
import { resetPasswordEmail } from '../../lib/emails/reset-password';
import { ApiError } from '../../utils/api-error';
import { getSettings } from '../settings/settings.service';
import { publicUserSelect } from '../users/users.service';
import type { LoginBody, RegisterBody, SendRegisterOtpBody, Locale } from './auth.schema';
import { consumeEmailCode, sendEmailCode, voidAllEmailCodes } from './email-codes.service';
import { checkSignupCode, sendSignupCode, spendSignupCode } from './signup-codes.service';
import { checkOtp, sendOtp, spendOtp } from './otp.service';
import {
  issueTokens,
  revokeAllSessions,
  revokeAllSessionsOps,
  revokeSession,
  rotateInSession,
  sessionTooOld,
  startSession,
} from './sessions.service';

export { issueTokens, revokeAllSessions };

type PublicUser = Prisma.UserGetPayload<{ select: typeof publicUserSelect }>;

/** The user as auth answers return it: the public fields plus emailVerified */
export const authUser = (user: PublicUser) => ({ ...user, emailVerified: user.emailVerifiedAt !== null });

// ---------- single-use tokens (reset password) ----------

/**
 * A new one-time link for this account, unless one was made in the last `waitMs` (then null). A lock per account
 * and type makes the check and the insert one step: parallel requests can't each pass the check and each send a link.
 */
async function createOneTimeToken(userId: string, type: TokenType, ttlMs: number, waitMs: number) {
  const token = generateToken();
  const created = await prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`${type}:${userId}`}))`;
    const recent = await tx.token.findFirst({
      where: { userId, type, createdAt: { gt: new Date(Date.now() - waitMs) } },
      select: { id: true },
    });
    if (recent) return false;
    await tx.token.deleteMany({ where: { userId, type, usedAt: null } }); // only the newest link works
    await tx.token.create({
      data: { tokenHash: hashToken(token), type, userId, expiresAt: new Date(Date.now() + ttlMs) },
    });
    return true;
  });
  return created ? token : null;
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

export const ACCOUNT_EXISTS = 'ACCOUNT_EXISTS';

/**
 * Neither the email nor the phone may have an account yet. Both cases give the same answer, so this can't tell
 * which of the two is registered; the client offers to log in (or recover the account) instead.
 */
export async function assertNewCustomer(email: string, phone: string) {
  const taken = await prisma.user.findFirst({
    where: { OR: [{ email }, { phone }] },
    select: { id: true },
  });
  if (taken) throw accountExists();
}

const accountExists = () =>
  ApiError.conflict('An account already uses this email or phone. Log in to continue', {
    code: ACCOUNT_EXISTS,
  });

/** A unique email/phone lost to a parallel sign-up: the same answer as when it was already taken */
export function isUniqueViolation(err: unknown) {
  return err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002';
}
export const rethrowAccountExists = (err: unknown): never => {
  if (isUniqueViolation(err)) throw accountExists();
  throw err;
};

/**
 * The sign-up SMS code, when the store asks for one (requirePhoneOtp): checked, not used. Returns what spendOtp
 * needs (spent inside the account's insert, so a refused insert never uses it up), or null with the code off.
 */
export async function checkSignUpSms(phone: string, otp: string | undefined) {
  if (!(await getSettings()).requirePhoneOtp) return null;
  if (!otp) throw ApiError.badRequest('Enter the code we sent to your phone');
  return checkOtp(phone, 'REGISTER', otp);
}

/** Customers sign up in Egypt: its zone must be on */
export async function egyptZoneId() {
  const zone = await prisma.zone.findUnique({ where: { code: 'EG' }, select: { id: true, isActive: true } });
  if (!zone?.isActive) throw new ApiError(503, 'Sign-up is closed for now');
  return zone.id;
}

/**
 * Sign-up step 1: checks the details and emails the sign-up code (always). Saves nothing but the codes.
 * When the store asks for the SMS code too (requirePhoneOtp) it also texts one: { otpRequired: true }.
 */
export async function sendRegisterOtp(input: SendRegisterOtpBody) {
  const [, , settings] = await Promise.all([
    assertNewCustomer(input.email, input.phone),
    egyptZoneId(),
    getSettings(),
  ]);
  const emailCode = await sendSignupCode(input.email, input.locale);
  if (!settings.requirePhoneOtp) {
    return { email: input.email, emailCode, phone: input.phone, otpRequired: false };
  }
  return { email: input.email, emailCode, ...(await sendOtp(input.phone, 'REGISTER')), otpRequired: true };
}

/**
 * Sign-up step 2: the emailed code proves the inbox, so the account is created with the email verified and signed
 * in at once (access + refresh token), with no separate login.
 */
export async function register(input: RegisterBody) {
  const [, zoneId] = await Promise.all([assertNewCustomer(input.email, input.phone), egyptZoneId()]);
  // Both codes are checked first and spent with the insert: a wrong code or a refused insert never uses the other up
  const signupCode = await checkSignupCode(input.email, input.emailCode);
  const smsCode = await checkSignUpSms(input.phone, input.otp);
  const password = await hashPassword(input.password);

  const user = await prisma
    .$transaction(async (tx) => {
      const created = await tx.user.create({
        data: {
          name: input.name,
          email: input.email,
          phone: input.phone,
          password,
          zoneId,
          isPhoneVerified: smsCode !== null,
          emailVerifiedAt: new Date(),
        },
        select: publicUserSelect,
      });
      await spendSignupCode(signupCode, tx);
      if (smsCode) await spendOtp(smsCode, tx);
      return created;
    })
    .catch(rethrowAccountExists);
  recordActivity({
    area: 'CUSTOMER',
    action: 'customer.registered',
    message: `New customer registered: ${user.email}`,
    actorId: user.id,
    target: { type: 'user', id: user.id, label: user.email },
  });

  const { accessToken, refreshToken } = await startSession(user);
  return { user: authUser(user), accessToken, refreshToken };
}

/** Checks an email + password. Same work and same error whether the email exists or not */
export async function verifyCredentials({ email, password }: LoginBody, adminOnly: boolean) {
  const user = await prisma.user.findUnique({
    where: { email },
    select: { ...publicUserSelect, password: true },
  });

  // A customer trying the admin login gets the same error too, so it can't be used to find staff accounts.
  const valid = await verifyPassword(password, user?.password ?? (await getDummyHash()));
  // Staff sign in on the dashboard login only, so its extra checks can't be skipped through the store's login
  const wrongDoor = adminOnly ? !can(user?.role ?? 'USER', 'admin:access') : user?.role !== 'USER';
  if (!user || !valid || wrongDoor) {
    throw ApiError.unauthorized('Invalid email or password');
  }
  // Only reached with the right password, so this reveals nothing to an attacker
  if (!user.isActive) throw ApiError.forbidden('Account is disabled');

  const { password: _password, ...publicUser } = user;
  return publicUser;
}

export async function login(input: LoginBody) {
  const user = await verifyCredentials(input, false);
  return { user: authUser(user), ...(await issueTokens(user)) };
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
  return { user: authUser(user), ...(await issueTokens(user)) };
}

/**
 * Rotation: every refresh revokes the old token and issues a new pair in the same session, each with a full new
 * lifetime (7 days / 15 days for customers). Lifetimes follow the account's current role, never the request.
 */
/**
 * A token rotated this recently, in a session that is still open, was most likely sent twice by the customer's
 * own app (two tabs or server components refreshing at once). Logout, blocking, password changes and theft
 * detection all close the session, so an open session means the token was revoked by rotation only.
 */
const REFRESH_RACE_WINDOW_MS = 30_000;
const refreshRace = () =>
  new ApiError(401, 'This refresh token was just used: use the newest tokens', { code: 'REFRESH_RACE' });

export async function refresh(
  refreshToken: string,
  retried = false,
): Promise<{ accessToken: string; refreshToken: string }> {
  const invalid = ApiError.unauthorized('Invalid refresh token');
  const stored = await prisma.refreshToken.findUnique({
    where: { tokenHash: hashToken(refreshToken) },
    include: {
      user: { select: { id: true, role: true, isActive: true } },
      session: { select: { revokedAt: true, createdAt: true } },
    },
  });

  if (!stored || stored.expiresAt < new Date() || !stored.user.isActive || stored.session?.revokedAt) {
    throw invalid;
  }
  if (stored.session && sessionTooOld(stored.session, stored.user.role)) throw invalid;

  // Rotated seconds ago in a still-open session: a parallel copy of the same refresh, not theft. Refused
  // without ending anything; the copy that won already holds the new tokens. Nothing new is issued here.
  if (
    stored.revokedAt &&
    stored.sessionId &&
    Date.now() - stored.revokedAt.getTime() < REFRESH_RACE_WINDOW_MS
  ) {
    throw refreshRace();
  }

  // A revoked token being used again means it was stolen: end every session of this user
  if (stored.revokedAt) {
    await revokeAllSessions(stored.userId);
    recordActivity({
      area: 'ACCOUNT',
      action: 'account.token_reuse',
      level: 'WARNING',
      message: 'A used refresh token was presented again: every session of the account was ended',
      actorId: stored.userId,
      target: { type: 'user', id: stored.userId, label: stored.userId },
    });
    throw ApiError.unauthorized('Refresh token reuse detected');
  }

  const { count } = await prisma.refreshToken.updateMany({
    where: { id: stored.id, revokedAt: null },
    data: { revokedAt: new Date() },
  });
  // A parallel copy rotated it between our read and our update: answered like any other parallel copy
  if (count !== 1) {
    if (retried) throw invalid;
    return refresh(refreshToken, true);
  }

  // A token from before sessions existed: it becomes a session of its own now
  if (!stored.sessionId) return issueTokens(stored.user);
  return rotateInSession(stored.user, stored.sessionId);
}

/** Logs out the device the refresh token belongs to: its access tokens stop working at once */
export async function logout(refreshToken: string) {
  const stored = await prisma.refreshToken.findUnique({
    where: { tokenHash: hashToken(refreshToken) },
    select: { id: true, sessionId: true },
  });
  if (!stored) return;
  if (stored.sessionId) return revokeSession(stored.sessionId);
  await prisma.refreshToken.updateMany({
    where: { id: stored.id, revokedAt: null },
    data: { revokedAt: new Date() },
  });
}

/**
 * The email's owner proved it (a reset link or a recovery code reached them): from now on the account is theirs.
 * New password, email marked verified, every session and outstanding code or link ended (whoever else held the
 * account is out). An account nobody had proven before also hides its earlier orders from the customer view:
 * they may have been placed by someone who registered with this email first, so they are never handed over.
 */
async function establishOwnership(userId: string, newPassword: string) {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { emailVerifiedAt: true } });
  if (!user) throw ApiError.badRequest('Invalid or expired code');
  const now = new Date();
  await prisma.$transaction([
    prisma.user.update({
      where: { id: userId },
      data: {
        password: await hashPassword(newPassword),
        emailVerifiedAt: now,
        ...(user.emailVerifiedAt === null && { ordersVisibleFrom: now }),
      },
    }),
    ...revokeAllSessionsOps(userId),
    prisma.token.deleteMany({ where: { userId, usedAt: null } }),
  ]);
  await voidAllEmailCodes(userId);
  recordActivity({
    area: 'ACCOUNT',
    action: 'account.recovered',
    level: user.emailVerifiedAt === null ? 'WARNING' : 'INFO',
    message:
      user.emailVerifiedAt === null
        ? 'The email owner took over an unverified account: every session ended, earlier orders hidden from it'
        : 'Password reset by email: every session ended',
    actorId: userId,
    target: { type: 'user', id: userId, label: userId },
  });
}

/** Always succeeds silently, so it can't be used to discover which emails exist. */
export async function forgotPassword(email: string, locale: Locale) {
  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, email: true, name: true },
  });
  if (!user) return;
  // In the background: an existing account answers as fast as a missing one
  void sendResetLink(user, locale).catch((err) => logger.error({ err }, 'Reset link failed'));
}

async function sendResetLink(user: { id: string; email: string; name: string | null }, locale: Locale) {
  // One link a minute per account, whatever the IP: nobody can flood an inbox (answered the same, it reveals nothing)
  const token = await createOneTimeToken(
    user.id,
    TokenType.RESET_PASSWORD,
    env.RESET_PASSWORD_EXPIRES_MINUTES * 60 * 1000,
    env.EMAIL_CODE_RESEND_SECONDS * 1000,
  );
  if (!token) return;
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

/** The reset link reached the inbox: that proves the email, so it is a full ownership change */
export async function resetPassword(token: string, newPassword: string) {
  const userId = await consumeOneTimeToken(token, TokenType.RESET_PASSWORD);
  await establishOwnership(userId, newPassword);
}

// ---------- email verification ----------

/** Emails a verification code to the signed-in customer's address; only this session can use it */
export async function sendVerificationCode(auth: { id: string; sessionId: string }, locale: Locale) {
  const user = await prisma.user.findUnique({
    where: { id: auth.id },
    select: { email: true, emailVerifiedAt: true },
  });
  if (!user) throw ApiError.unauthorized();
  if (user.emailVerifiedAt) throw ApiError.conflict('Your email is already verified');
  return sendEmailCode({
    userId: auth.id,
    email: user.email,
    purpose: 'VERIFY_EMAIL',
    sessionId: auth.sessionId,
    locale,
  });
}

/**
 * The code from the inbox, typed in the session that asked for it: the email is proven. Every other session of
 * the account ends (they only knew the password, which anyone who registered with this email chose).
 */
export async function verifyEmail(auth: { id: string; sessionId: string }, code: string) {
  const user = await prisma.user.findUnique({
    where: { id: auth.id },
    select: { email: true, emailVerifiedAt: true },
  });
  if (!user) throw ApiError.unauthorized();
  if (user.emailVerifiedAt) throw ApiError.conflict('Your email is already verified');
  await consumeEmailCode({
    userId: auth.id,
    email: user.email,
    purpose: 'VERIFY_EMAIL',
    code,
    sessionId: auth.sessionId,
  });
  const [verified] = await prisma.$transaction([
    prisma.user.update({
      where: { id: auth.id },
      data: { emailVerifiedAt: new Date() },
      select: publicUserSelect,
    }),
    ...revokeAllSessionsOps(auth.id, auth.sessionId),
  ]);
  recordActivity({
    area: 'ACCOUNT',
    action: 'account.email_verified',
    message: `Email verified: ${verified.email}`,
    actorId: auth.id,
    target: { type: 'user', id: auth.id, label: verified.email },
  });
  return { user: authUser(verified) };
}

// ---------- account recovery (by email code, without leaving checkout) ----------

/** Emails a recovery code when the account exists. Always the same answer, so it reveals nothing */
export async function sendRecoveryCode(email: string, locale: Locale) {
  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, email: true, role: true },
  });
  // Staff accounts are recovered by the reset link only: a 6-digit code must never open the dashboard
  if (!user || user.role !== 'USER') return;
  // In the background: an existing account answers as fast as a missing one. Too soon or too many is answered
  // like a success too, or the limit would reveal that the account exists
  void sendEmailCode({ userId: user.id, email: user.email, purpose: 'RECOVER_ACCOUNT', locale }).catch(
    (err) => {
      if (!(err instanceof ApiError && err.statusCode === 429)) logger.error({ err }, 'Recovery code failed');
    },
  );
}

/**
 * The recovery code + a new password: the account becomes the email owner's (see establishOwnership) and is
 * signed in at once, so checkout continues without leaving the page.
 */
export async function recoverAccount(input: { email: string; code: string; password: string }) {
  const invalid = ApiError.badRequest('Invalid or expired code');
  const found = await prisma.user.findUnique({
    where: { email: input.email },
    select: { id: true, email: true, isActive: true, role: true },
  });
  if (!found || found.role !== 'USER') throw invalid;
  await consumeEmailCode({
    userId: found.id,
    email: found.email,
    purpose: 'RECOVER_ACCOUNT',
    code: input.code,
  });
  // Only reached with the right code, so this reveals nothing to an attacker
  if (!found.isActive) throw ApiError.forbidden('Account is disabled');
  await establishOwnership(found.id, input.password);
  const user = await prisma.user.findUniqueOrThrow({ where: { id: found.id }, select: publicUserSelect });
  return { user: authUser(user), ...(await issueTokens(user)) };
}
