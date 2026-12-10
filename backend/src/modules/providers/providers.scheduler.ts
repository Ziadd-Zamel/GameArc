import { logger } from '../../lib/logger';
import { prisma } from '../../lib/prisma';
import { getAdapter } from './adapters';
import { claimSync, runSync } from './providers.sync';

/** How often the scheduler looks for a provider that is due (the sync itself runs every `intervalMinutes`) */
const CHECK_EVERY_MS = 5 * 60 * 1000;
/** The first look waits a little, so a server start isn't slowed down by a sync */
const FIRST_CHECK_AFTER_MS = 60 * 1000;

let running = false;

/**
 * Keeps every active, configured provider's catalog fresh in the background: a sync is due once
 * `intervalMinutes` have passed since its last one started or finished, whichever is later (so a failed
 * sync waits a full interval instead of retrying in a loop).
 *
 * The dashboard never starts a sync by itself; this and the "Sync now" button are the only ways.
 * claimSync is atomic, so a scheduled sync and a click can't run at the same time. Scheduled syncs are
 * silent: the dashboard doesn't show them running, and their failures are only logged.
 */
async function syncDueProviders(intervalMinutes: number) {
  if (running) return;
  running = true;
  try {
    const providers = await prisma.provider.findMany({
      where: { isActive: true },
      select: { id: true, slug: true, name: true, lastSyncedAt: true, syncStartedAt: true },
    });

    for (const provider of providers) {
      const adapter = getAdapter(provider.slug);
      if (!adapter?.isConfigured()) continue;
      // Some providers allow few calls a day: they wait longer between syncs
      const minutes = Math.max(intervalMinutes, adapter.minSyncIntervalMinutes ?? 0);
      const dueBefore = new Date(Date.now() - minutes * 60 * 1000);
      const last = Math.max(provider.lastSyncedAt?.getTime() ?? 0, provider.syncStartedAt?.getTime() ?? 0);
      if (last > dueBefore.getTime()) continue;
      if (!(await claimSync(provider.id, false))) continue; // already running (e.g. someone clicked Sync now)

      logger.info({ providerId: provider.id, provider: provider.name }, 'Scheduled provider sync starting');
      // One at a time: providers share our outbound bandwidth and each has its own rate limits
      await runSync(provider.id);
    }
  } catch (err) {
    logger.error({ err }, 'Scheduled provider sync check failed');
  } finally {
    running = false;
  }
}

/** Starts the background schedule. Call it once per server (the cluster primary). 0 turns it off. */
export function startSyncScheduler(intervalMinutes: number) {
  if (intervalMinutes <= 0) {
    logger.info('Scheduled provider syncs are off (PROVIDER_SYNC_INTERVAL_MINUTES=0)');
    return;
  }
  logger.info({ intervalMinutes }, 'Scheduled provider syncs on');
  setTimeout(() => void syncDueProviders(intervalMinutes), FIRST_CHECK_AFTER_MS).unref();
  setInterval(() => void syncDueProviders(intervalMinutes), CHECK_EVERY_MS).unref();
}
