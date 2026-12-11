import { Router } from 'express';
import { prisma } from '../../lib/prisma';

const router = Router();

// Liveness: is the process up? Public, so it says nothing else (no uptime, version or host)
router.get('/', (_req, res) => {
  res.json({ status: 'ok' });
});

// Readiness: can we reach the database?
router.get('/ready', async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: 'ok', database: 'up' });
  } catch {
    res.status(503).json({ status: 'error', database: 'down' });
  }
});

export default router;
