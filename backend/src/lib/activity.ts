import { AsyncLocalStorage } from 'node:async_hooks';
import type { ActivityLevel, Prisma } from '@prisma/client';
import { logger } from './logger';
import { prisma } from './prisma';

/**
 * The activity log (dashboard → Logs). Who acted comes from the request (set by `authenticate`), so services
 * just call logActivity(); outside a request (fulfilment, payments, syncs) the actor is the system.
 * Writing a log never fails the work it describes: errors are only logged to the console.
 * Never put secrets, delivered codes or full checkout data in a message or details.
 */

export type ActivityArea =
  'ORDER' | 'PAYMENT' | 'PROVIDER' | 'CATALOG' | 'CUSTOMER' | 'STORE' | 'SETTINGS' | 'ACCOUNT';

type Context = { actorId?: string; ip?: string };
const context = new AsyncLocalStorage<Context>();

/** Runs the rest of a request with its actor known to logActivity */
export const runWithActor = (ctx: Context, fn: () => void) => context.run(ctx, fn);

const names = new Map<string, { name: string; at: number }>();
async function nameOf(userId: string) {
  const hit = names.get(userId);
  if (hit && Date.now() - hit.at < 5 * 60 * 1000) return hit.name;
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { name: true, email: true } });
  const name = user?.name || user?.email || 'Deleted user';
  names.set(userId, { name, at: Date.now() });
  return name;
}

export type ActivityEntry = {
  area: ActivityArea;
  action: string;
  message: string;
  level?: ActivityLevel;
  target?: { type: string; id: string; label?: string | null };
  details?: Prisma.InputJsonValue;
  /** Who did it, when not the request's user (e.g. a login, before a token exists) */
  actorId?: string | null;
};

export async function logActivity(entry: ActivityEntry) {
  try {
    const ctx = context.getStore();
    const actorId = entry.actorId === undefined ? (ctx?.actorId ?? null) : entry.actorId;
    await prisma.activityLog.create({
      data: {
        area: entry.area,
        action: entry.action.slice(0, 60),
        level: entry.level ?? 'INFO',
        message: entry.message.slice(0, 500),
        actorId,
        actorName: actorId ? await nameOf(actorId) : null,
        targetType: entry.target?.type.slice(0, 30) ?? null,
        targetId: entry.target?.id.slice(0, 100) ?? null,
        targetLabel: entry.target?.label?.slice(0, 200) ?? null,
        ip: ctx?.ip?.slice(0, 64) ?? null,
        details: entry.details,
      },
    });
  } catch (err) {
    logger.error({ err, action: entry.action }, 'Could not write the activity log');
  }
}

/** Fire and forget: the caller never waits on (or fails because of) the log */
export const recordActivity = (entry: ActivityEntry) => void logActivity(entry);
