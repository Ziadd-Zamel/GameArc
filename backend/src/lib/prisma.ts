import { PrismaClient } from '@prisma/client';
import { isProd } from '../config/env';

// One client per process. Pool size is set in DATABASE_URL (?connection_limit=10).
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: isProd ? ['error'] : ['warn', 'error'],
  });

if (!isProd) globalForPrisma.prisma = prisma;
