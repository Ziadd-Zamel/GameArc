import { afterAll } from 'vitest';
import { assertSafeTestDatabase, blockOutgoingNetwork } from './safety';

// Runs in every test worker before any test file is loaded
if (process.env.NODE_ENV !== 'test') throw new Error('Tests must run with NODE_ENV=test');
const db = assertSafeTestDatabase(process.env.DATABASE_URL);
blockOutgoingNetwork(db.hostname);

afterAll(async () => {
  const { prisma } = await import('../src/lib/prisma.js');
  await prisma.$disconnect();
});
