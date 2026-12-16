import { createHmac, randomInt, timingSafeEqual } from 'node:crypto';
import { Prisma, type OtpPurpose } from '@prisma/client';
import { env } from '../../config/env';
import { recordActivity } from '../../lib/activity';
import { prisma } from '../../lib/prisma';
import { maskPhone, sendSms } from '../../lib/sms';
import { ApiError } from '../../utils/api-error';

/**
 * SMS codes. Only the phone, the code's hash and its limits are kept; no account data.
 * Every SMS costs money, so sending is limited per phone (60 s apart, 5 an hour), per IP (rate-limit
 * middleware) and for the whole store per day (SMS_DAILY_LIMIT).
 */
const CODE_TTL_MS = 10 * 60_000;
const RESEND_MS = 60_000;
const HOUR_MS = 60 * 60_000;
const MAX_SENDS_PER_HOUR = 5;
const MAX_WRONG = 5;

const tooMany = (message: string, retryAfterMs: number) => ApiError.tooMany(message, retryAfterMs);

/** HMAC keyed by a server secret: the stored hash can't be turned back into the 6 digits */
const hashCode = (phone: string, code: string) =>
  createHmac('sha256', env.JWT_ACCESS_SECRET).update(`otp:${phone}:${code}`).digest('hex');

/** Today in Cairo, e.g. 2026-12-10 */
const cairoDay = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo' }).format(new Date());

const messageFor = (code: string) => `GameArc: رمز التحقق ${code}. صالح 10 دقائق. لا تشاركه مع أحد.`;

/** Counts one SMS against today's store-wide limit; refuses past it */
async function countTodaysSms() {
  const day = cairoDay();
  const { count } = await prisma.smsDailyCount.upsert({
    where: { day },
    create: { day, count: 1 },
    update: { count: { increment: 1 } },
  });
  if (count <= env.SMS_DAILY_LIMIT) return;
  if (count === env.SMS_DAILY_LIMIT + 1) {
    recordActivity({
      area: 'CUSTOMER',
      action: 'otp.daily_limit',
      level: 'ERROR',
      message: `Daily SMS limit reached (${env.SMS_DAILY_LIMIT}): sign-up codes are paused until midnight Cairo time. Unusual traffic may be an attack; raise SMS_DAILY_LIMIT if it's real.`,
    });
  }
  throw new ApiError(503, 'Verification codes are paused for today, try again later');
}

/** Sends a new code to the phone, replacing any older one. Returns when to expect it and when to resend */
export async function sendOtp(phone: string, purpose: OtpPurpose) {
  const now = new Date();
  const code = String(randomInt(0, 1_000_000)).padStart(6, '0');
  const codeHash = hashCode(phone, code);
  const expiresAt = new Date(now.getTime() + CODE_TTL_MS);
  const existing = await prisma.phoneOtp.findUnique({ where: { phone_purpose: { phone, purpose } } });

  if (existing) {
    const wait = existing.lastSentAt.getTime() + RESEND_MS - now.getTime();
    if (wait > 0) throw tooMany(`Wait ${Math.ceil(wait / 1000)} seconds before asking for a new code`, wait);
    const newWindow = now.getTime() - existing.windowStart.getTime() >= HOUR_MS;
    if (!newWindow && existing.sends >= MAX_SENDS_PER_HOUR) {
      throw tooMany(
        'Too many codes for this number. Try again in an hour',
        existing.windowStart.getTime() + HOUR_MS - now.getTime(),
      );
    }
    await countTodaysSms();
    // Only if nobody sent one in between: two requests at once send one SMS
    const { count } = await prisma.phoneOtp.updateMany({
      where: { id: existing.id, lastSentAt: existing.lastSentAt },
      data: {
        codeHash,
        expiresAt,
        attempts: 0,
        lastSentAt: now,
        ...(newWindow ? { sends: 1, windowStart: now } : { sends: { increment: 1 } }),
      },
    });
    if (count !== 1) throw tooMany('A code was just sent, wait a minute', RESEND_MS);
  } else {
    await countTodaysSms();
    try {
      await prisma.phoneOtp.create({ data: { phone, purpose, codeHash, expiresAt } });
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
        throw tooMany('A code was just sent, wait a minute', RESEND_MS);
      }
      throw err;
    }
  }

  // Old finished codes: nothing left to check against them
  void prisma.phoneOtp
    .deleteMany({ where: { expiresAt: { lt: new Date(now.getTime() - HOUR_MS) } } })
    .catch(() => {});

  try {
    await sendSms(phone, messageFor(code));
  } catch (err) {
    recordActivity({
      area: 'CUSTOMER',
      action: 'otp.send_failed',
      level: 'ERROR',
      message: `Couldn't send the sign-up code to ${maskPhone(phone)}: ${(err as Error).message}`,
    });
    if (err instanceof ApiError) throw err;
    throw new ApiError(502, "The SMS couldn't be sent. Try again in a minute");
  }
  recordActivity({
    area: 'CUSTOMER',
    action: 'otp.sent',
    message: `Sign-up code sent to ${maskPhone(phone)}`,
  });
  return { phone, expiresInSeconds: CODE_TTL_MS / 1000, resendInSeconds: RESEND_MS / 1000 };
}

/**
 * Checks a typed code without using it. A wrong code counts against the code's tries; at the limit the code
 * is deleted, so guessing all million needs a new SMS every 5 tries (and those are limited too).
 * Returns what spendOtp needs.
 */
export async function checkOtp(phone: string, purpose: OtpPurpose, code: string) {
  const expired = ApiError.badRequest('The code has expired. Ask for a new one');
  const record = await prisma.phoneOtp.findUnique({ where: { phone_purpose: { phone, purpose } } });
  if (!record || record.expiresAt < new Date()) throw expired;

  const typed = Buffer.from(hashCode(phone, code));
  if (!timingSafeEqual(typed, Buffer.from(record.codeHash))) {
    // Counted only while under the limit: parallel guesses can't go past it
    const { count } = await prisma.phoneOtp.updateMany({
      where: { id: record.id, codeHash: record.codeHash, attempts: { lt: MAX_WRONG } },
      data: { attempts: { increment: 1 } },
    });
    const left = MAX_WRONG - record.attempts - 1;
    if (count !== 1 || left <= 0) {
      await prisma.phoneOtp.deleteMany({ where: { id: record.id, codeHash: record.codeHash } });
      recordActivity({
        area: 'CUSTOMER',
        action: 'otp.locked',
        level: 'WARNING',
        message: `Too many wrong codes for ${maskPhone(phone)}: the code was cancelled`,
      });
      throw ApiError.badRequest('Too many wrong codes. Ask for a new one');
    }
    throw ApiError.badRequest(`Wrong code. ${left} ${left === 1 ? 'try' : 'tries'} left`);
  }

  return { id: record.id, codeHash: record.codeHash };
}

/**
 * Uses up a checked code. Deleting it is what uses it: two requests with the right code can't both pass. Takes the
 * transaction client the account is created in, so a refused insert never spends the code.
 */
export async function spendOtp(
  record: { id: string; codeHash: string },
  db: Pick<Prisma.TransactionClient, 'phoneOtp'> = prisma,
) {
  const { count } = await db.phoneOtp.deleteMany({ where: { id: record.id, codeHash: record.codeHash } });
  if (count !== 1) throw ApiError.badRequest('The code has expired. Ask for a new one');
}
