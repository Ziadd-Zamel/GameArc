import { prisma } from '../../lib/prisma';
import { logger } from '../../lib/logger';

const HOUR_MS = 60 * 60_000;
const DAY_MS = 24 * HOUR_MS;

/**
 * Deletes auth rows that can never be used again, so these tables don't grow forever (one refresh-token row is
 * added on every refresh):
 *  - refresh tokens and one-time tokens (reset links) a day after they expired
 *  - email codes a day after they expired, once their send and wrong-code windows are over (the rows hold the limits)
 *  - sessions with no refresh token left that haven't changed for 30 days (every access token of theirs has expired)
 */
export async function cleanUpAuth() {
  const now = Date.now();
  const dayAgo = new Date(now - DAY_MS);
  const [refresh, tokens, codes, sessions] = await prisma.$transaction([
    prisma.refreshToken.deleteMany({ where: { expiresAt: { lt: dayAgo } } }),
    prisma.token.deleteMany({ where: { expiresAt: { lt: dayAgo } } }),
    prisma.emailChallenge.deleteMany({
      where: { expiresAt: { lt: dayAgo }, lastSentAt: { lt: dayAgo }, failuresSince: { lt: dayAgo } },
    }),
    prisma.userSession.deleteMany({
      where: { updatedAt: { lt: new Date(now - 30 * DAY_MS) }, refreshTokens: { none: {} } },
    }),
  ]);
  const removed = refresh.count + tokens.count + codes.count + sessions.count;
  if (removed > 0)
    logger.info(
      { refresh: refresh.count, tokens: tokens.count, codes: codes.count, sessions: sessions.count },
      'Auth cleanup',
    );
}

/** Hourly, once per server (the cluster primary) */
export function startAuthCleanup() {
  const run = () => void cleanUpAuth().catch((err: unknown) => logger.error({ err }, 'Auth cleanup failed'));
  setTimeout(run, 60_000).unref();
  setInterval(run, HOUR_MS).unref();
}
