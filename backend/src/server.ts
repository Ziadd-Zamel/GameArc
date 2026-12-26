import cluster from 'node:cluster';
import { createApp } from './app';
import { env } from './config/env';
import { logger } from './lib/logger';
import { prisma } from './lib/prisma';
import { startFulfillment } from './modules/orders/orders.fulfillment';
import { startAlerts } from './modules/alerts/alerts.service';
import { startAuthCleanup } from './modules/auth/auth.cleanup';
import { refreshRates } from './modules/exchange-rates/exchange-rates.service';
import { startSyncScheduler } from './modules/providers/providers.scheduler';
import { startSteamRefresh } from './modules/steam-games/steam-games.service';
import { recoverInterruptedSyncs } from './modules/providers/providers.sync';

function startWorker() {
  // Load exchange rates in the background so the first page that needs them is not kept waiting
  refreshRates();

  const server = createApp().listen(env.PORT, () => {
    logger.info(`🚀 Listening on http://localhost:${env.PORT} (${env.NODE_ENV}, pid ${process.pid})`);
  });

  // Timeouts: drop slow clients (slowloris) and keep connections alive longer than the load balancer
  server.requestTimeout = 30_000;
  server.headersTimeout = 66_000;
  server.keepAliveTimeout = 65_000;

  let shuttingDown = false;
  const shutdown = (signal: string) => {
    if (shuttingDown) return;
    shuttingDown = true;
    logger.info(`${signal} received, closing server`);
    server.close(async () => {
      await prisma.$disconnect();
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10_000).unref();
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

function startPrimary() {
  logger.info(`Primary ${process.pid} starting ${env.CLUSTER_WORKERS} workers`);
  for (let i = 0; i < env.CLUSTER_WORKERS; i++) cluster.fork();

  let shuttingDown = false;
  cluster.on('exit', (worker, code) => {
    if (shuttingDown) return;
    logger.warn({ pid: worker.process.pid, code }, 'Worker died, restarting');
    cluster.fork();
  });

  const shutdown = () => {
    shuttingDown = true;
    for (const worker of Object.values(cluster.workers ?? {})) worker?.process.kill('SIGTERM');
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

process.on('unhandledRejection', (reason) => logger.error({ reason }, 'Unhandled promise rejection'));
process.on('uncaughtException', (err) => {
  logger.fatal({ err }, 'Uncaught exception');
  process.exit(1);
});

// Once per server (workers restarted by the primary don't repeat it): clear syncs a restart cut off,
// then keep the catalogs fresh in the background
if (cluster.isPrimary) {
  void recoverInterruptedSyncs();
  startSyncScheduler(env.PROVIDER_SYNC_INTERVAL_MINUTES);
  if (env.PROVIDER_SYNC_INTERVAL_MINUTES > 0) startSteamRefresh();
  // Buys paid orders from the providers: only here, so no order is ever worked on by two processes
  startFulfillment();
  // Deletes expired tokens, codes and dead sessions
  startAuthCleanup();
  // Emails the owner about failed orders, payment problems and low balances
  startAlerts();
}

if (env.CLUSTER_WORKERS > 1 && cluster.isPrimary) startPrimary();
else startWorker();
