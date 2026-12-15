import { createHmac, randomInt, timingSafeEqual } from 'node:crypto';
import { Prisma } from '@prisma/client';
import { env } from '../../config/env';
import { emailCodeEmail } from '../../lib/emails/email-code';
import { sendMailInBackground } from '../../lib/mailer';
import { prisma } from '../../lib/prisma';
import { ApiError } from '../../utils/api-error';

/**
 * The sign-up email code: a new customer proves they read the inbox before the account exists (register and the
 * new-customer checkout both need it). Same limits as the account email codes (EMAIL_CODE_*), keyed by the email
 * because there is no account yet. Only an HMAC of the code is stored; codes are never logged.
 */

const HOUR_MS = 60 * 60_000;
/** Not a hex HMAC: no typed code can ever match it */
const VOID = 'void';
const tooMany = (message: string) => new ApiError(429, message);
type Db = Pick<Prisma.TransactionClient, 'signupEmailCode'>;

const hashCode = (email: string, code: string) =>
  createHmac('sha256', env.JWT_ACCESS_SECRET).update(`signup-code:${email}:${code}`).digest('hex');

/** Makes a new code for this email, replaces the previous one and emails it in the background */
export async function sendSignupCode(email: string, locale: 'ar' | 'en') {
  const now = new Date();
  const code = String(randomInt(0, 1_000_000)).padStart(6, '0');
  const codeHash = hashCode(email, code);
  const expiresAt = new Date(now.getTime() + env.EMAIL_CODE_EXPIRES_MINUTES * 60_000);
  const existing = await prisma.signupEmailCode.findUnique({ where: { email } });

  if (existing) {
    const wait = existing.lastSentAt.getTime() + env.EMAIL_CODE_RESEND_SECONDS * 1000 - now.getTime();
    if (wait > 0) throw tooMany(`Wait ${Math.ceil(wait / 1000)} seconds before asking for a new code`);
    const newWindow = now.getTime() - existing.windowStart.getTime() >= HOUR_MS;
    if (!newWindow && existing.sends >= env.EMAIL_CODE_MAX_SENDS_PER_HOUR) {
      throw tooMany('Too many codes for this email. Try again in an hour');
    }
    // Only if nobody sent one in between: two requests at once send one code
    const { count } = await prisma.signupEmailCode.updateMany({
      where: { id: existing.id, lastSentAt: existing.lastSentAt },
      data: {
        codeHash,
        expiresAt,
        attempts: 0,
        lastSentAt: now,
        ...(newWindow ? { sends: 1, windowStart: now } : { sends: { increment: 1 } }),
      },
    });
    if (count !== 1) throw tooMany('A code was just sent, wait a minute');
  } else {
    try {
      await prisma.signupEmailCode.create({ data: { email, codeHash, expiresAt } });
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
        throw tooMany('A code was just sent, wait a minute');
      }
      throw err;
    }
  }

  // Old finished codes whose hour window is over: nothing left to check or count against them
  const hourAgo = new Date(now.getTime() - HOUR_MS);
  void prisma.signupEmailCode
    .deleteMany({ where: { expiresAt: { lt: hourAgo }, lastSentAt: { lt: hourAgo } } })
    .catch(() => {});

  sendMailInBackground(
    emailCodeEmail({ to: email, code, minutes: env.EMAIL_CODE_EXPIRES_MINUTES, purpose: 'verify', locale }),
  );
  return {
    expiresInSeconds: env.EMAIL_CODE_EXPIRES_MINUTES * 60,
    resendInSeconds: env.EMAIL_CODE_RESEND_SECONDS,
  };
}

/**
 * Checks a typed sign-up code without using it. Every failure gives the same answer. A wrong code counts against
 * it; at the limit it stops working and a new one must be sent. Returns what spendSignupCode needs.
 */
export async function checkSignupCode(email: string, code: string) {
  const record = await prisma.signupEmailCode.findUnique({ where: { email } });
  if (!record || record.expiresAt < new Date()) throw invalidCode();

  const typed = Buffer.from(hashCode(email, code));
  const stored = Buffer.from(record.codeHash);
  if (stored.length !== typed.length || !timingSafeEqual(typed, stored)) {
    // Counted only while under the limit: parallel guesses can't go past it
    const { count } = await prisma.signupEmailCode.updateMany({
      where: { id: record.id, codeHash: record.codeHash, attempts: { lt: env.EMAIL_CODE_MAX_ATTEMPTS } },
      data: { attempts: { increment: 1 } },
    });
    if (count !== 1 || record.attempts + 1 >= env.EMAIL_CODE_MAX_ATTEMPTS) await voidCode(record);
    throw invalidCode();
  }
  return { id: record.id, codeHash: record.codeHash };
}

/**
 * Uses up a checked code. Voiding it is what uses it: two requests with the right code can't both pass. Takes the
 * transaction client when the account is created in one (checkout), so a refused insert never spends the code.
 */
export async function spendSignupCode(record: { id: string; codeHash: string }, db: Db = prisma) {
  if ((await voidCode(record, db)) !== 1) throw invalidCode();
}

/** Register: check and use up in one go */
export async function consumeSignupCode(email: string, code: string) {
  await spendSignupCode(await checkSignupCode(email, code));
}

const invalidCode = () => ApiError.badRequest('Invalid or expired code');

/**
 * A used or locked code stops working. The row stays so the send limits keep counting: deleting it would let
 * someone reset the hourly limit.
 */
async function voidCode(record: { id: string; codeHash: string }, db: Db = prisma) {
  const { count } = await db.signupEmailCode.updateMany({
    where: { id: record.id, codeHash: record.codeHash },
    data: { codeHash: VOID, expiresAt: new Date(0) },
  });
  return count;
}
