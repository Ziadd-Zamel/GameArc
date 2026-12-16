import { createHmac, randomInt, timingSafeEqual } from 'node:crypto';
import { Prisma, type EmailChallengePurpose } from '@prisma/client';
import { env } from '../../config/env';
import { emailCodeEmail } from '../../lib/emails/email-code';
import { sendMailInBackground } from '../../lib/mailer';
import { prisma } from '../../lib/prisma';
import { ApiError } from '../../utils/api-error';

/**
 * 6-digit codes sent by email: they prove that whoever types them reads that inbox.
 * One challenge per account and purpose: a new code replaces the old one (the old one stops working).
 * Only an HMAC of the code is stored (keyed by a server secret, bound to the account, purpose and address).
 * Limits: a code lives EMAIL_CODE_EXPIRES_MINUTES, allows EMAIL_CODE_MAX_ATTEMPTS wrong tries, is used once;
 * a new one can be sent every EMAIL_CODE_RESEND_SECONDS and EMAIL_CODE_MAX_SENDS_PER_HOUR an hour per account.
 * After EMAIL_CODE_MAX_FAILURES_PER_DAY wrong codes in 24 hours (across codes) the purpose is locked for the rest of
 * that day: without it, new codes every hour would allow hundreds of guesses a day at an account.
 * The per-IP limits are in the routes. Codes are never logged (the mailer never logs a body).
 */

const HOUR_MS = 60 * 60_000;
const DAY_MS = 24 * HOUR_MS;

/** Too many wrong codes today: no new code and no check until the 24-hour window ends */
const lockedToday = (r: { failures: number; failuresSince: Date }) =>
  r.failures >= env.EMAIL_CODE_MAX_FAILURES_PER_DAY && Date.now() - r.failuresSince.getTime() < DAY_MS;
/** Not a hex HMAC: no typed code can ever match it */
const VOID = 'void';
const tooMany = (message: string, retryAfterMs: number) => ApiError.tooMany(message, retryAfterMs);

const hashCode = (userId: string, purpose: EmailChallengePurpose, email: string, code: string) =>
  createHmac('sha256', env.JWT_ACCESS_SECRET)
    .update(`email-code:${userId}:${purpose}:${email}:${code}`)
    .digest('hex');

type SendInput = {
  userId: string;
  email: string;
  purpose: EmailChallengePurpose;
  /** VERIFY_EMAIL: the session asking. Only it can use the code */
  sessionId?: string | null;
  locale: 'ar' | 'en';
};

/**
 * Makes a new code, replaces the account's previous one for this purpose and emails it in the background.
 * A failed delivery is logged by the mailer and changes nothing else (the customer asks for a new code).
 */
export async function sendEmailCode(input: SendInput) {
  const now = new Date();
  const code = String(randomInt(0, 1_000_000)).padStart(6, '0');
  const codeHash = hashCode(input.userId, input.purpose, input.email, code);
  const expiresAt = new Date(now.getTime() + env.EMAIL_CODE_EXPIRES_MINUTES * 60_000);
  const sessionId = input.sessionId ?? null;
  const key = { userId_purpose: { userId: input.userId, purpose: input.purpose } };
  const existing = await prisma.emailChallenge.findUnique({ where: key });

  if (existing) {
    if (lockedToday(existing)) {
      throw tooMany(
        'Too many wrong codes for this account. Try again tomorrow',
        existing.failuresSince.getTime() + DAY_MS - now.getTime(),
      );
    }
    const wait = existing.lastSentAt.getTime() + env.EMAIL_CODE_RESEND_SECONDS * 1000 - now.getTime();
    if (wait > 0) throw tooMany(`Wait ${Math.ceil(wait / 1000)} seconds before asking for a new code`, wait);
    const newWindow = now.getTime() - existing.windowStart.getTime() >= HOUR_MS;
    if (!newWindow && existing.sends >= env.EMAIL_CODE_MAX_SENDS_PER_HOUR) {
      throw tooMany(
        'Too many codes for this account. Try again in an hour',
        existing.windowStart.getTime() + HOUR_MS - now.getTime(),
      );
    }
    // Only if nobody sent one in between: two requests at once send one code
    const { count } = await prisma.emailChallenge.updateMany({
      where: { id: existing.id, lastSentAt: existing.lastSentAt },
      data: {
        codeHash,
        email: input.email,
        sessionId,
        expiresAt,
        attempts: 0,
        lastSentAt: now,
        ...(newWindow ? { sends: 1, windowStart: now } : { sends: { increment: 1 } }),
      },
    });
    if (count !== 1)
      throw tooMany('A code was just sent, wait a minute', env.EMAIL_CODE_RESEND_SECONDS * 1000);
  } else {
    try {
      await prisma.emailChallenge.create({
        data: { ...key.userId_purpose, email: input.email, sessionId, codeHash, expiresAt },
      });
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
        throw tooMany('A code was just sent, wait a minute', env.EMAIL_CODE_RESEND_SECONDS * 1000);
      }
      throw err;
    }
  }

  sendMailInBackground(
    emailCodeEmail({
      to: input.email,
      code,
      minutes: env.EMAIL_CODE_EXPIRES_MINUTES,
      purpose: input.purpose === 'VERIFY_EMAIL' ? 'verify' : 'recover',
      locale: input.locale,
    }),
  );
  return {
    expiresInSeconds: env.EMAIL_CODE_EXPIRES_MINUTES * 60,
    resendInSeconds: env.EMAIL_CODE_RESEND_SECONDS,
  };
}

/**
 * Checks a typed code and uses it up. Every failure gives the same answer (no hint whether an account or a code
 * exists). A wrong code counts against the challenge; at the limit it is deleted and a new one must be sent.
 */
export async function consumeEmailCode(input: {
  userId: string;
  email: string;
  purpose: EmailChallengePurpose;
  code: string;
  sessionId?: string | null;
}) {
  const invalid = ApiError.badRequest('Invalid or expired code');
  const record = await prisma.emailChallenge.findUnique({
    where: { userId_purpose: { userId: input.userId, purpose: input.purpose } },
  });
  if (!record || record.expiresAt < new Date() || record.email !== input.email || lockedToday(record))
    throw invalid;
  // A verification code works only in the session that asked for it
  if (record.purpose === 'VERIFY_EMAIL' && record.sessionId !== (input.sessionId ?? null)) throw invalid;

  const typed = Buffer.from(hashCode(input.userId, input.purpose, input.email, input.code));
  const stored = Buffer.from(record.codeHash);
  if (stored.length !== typed.length || !timingSafeEqual(typed, stored)) {
    // Counted only while under the limit: parallel guesses can't go past it
    const { count } = await prisma.emailChallenge.updateMany({
      where: { id: record.id, codeHash: record.codeHash, attempts: { lt: env.EMAIL_CODE_MAX_ATTEMPTS } },
      data: {
        attempts: { increment: 1 },
        ...(Date.now() - record.failuresSince.getTime() >= DAY_MS
          ? { failures: 1, failuresSince: new Date() }
          : { failures: { increment: 1 } }),
      },
    });
    if (count !== 1 || record.attempts + 1 >= env.EMAIL_CODE_MAX_ATTEMPTS) await voidCode(record);
    throw invalid;
  }

  // Voiding it is what uses it: two requests with the right code can't both pass
  if ((await voidCode(record)) !== 1) throw invalid;
}

/**
 * A used or locked code stops working. The row stays (until the code would have expired anyway) so the send
 * limits keep counting: deleting it would let someone reset the hourly limit.
 */
async function voidCode(record: { id: string; codeHash: string }) {
  const { count } = await prisma.emailChallenge.updateMany({
    where: { id: record.id, codeHash: record.codeHash },
    data: { codeHash: VOID, expiresAt: new Date(0) },
  });
  return count;
}

/** Every code of an account stops working (ownership changed hands, the email changed) */
export async function voidAllEmailCodes(userId: string) {
  await voidAllEmailCodesOp(userId);
}

/** The same, as one operation for a transaction (the password changed) */
export const voidAllEmailCodesOp = (userId: string) =>
  prisma.emailChallenge.updateMany({ where: { userId }, data: { codeHash: VOID, expiresAt: new Date(0) } });
