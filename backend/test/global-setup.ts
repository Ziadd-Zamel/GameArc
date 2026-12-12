import { execFileSync } from 'node:child_process';
import path from 'node:path';
import type { TestProject } from 'vitest/node';
import { assertSafeTestDatabase } from './safety';

/**
 * Runs once before all test files: checks the database is a local throwaway one, then applies every migration
 * to it (the same `migrate deploy` production uses; it never resets or drops anything).
 */
export default function globalSetup(project: TestProject) {
  const env = project.config.env as Record<string, string>;
  assertSafeTestDatabase(env.DATABASE_URL);
  const prismaCli = path.join(process.cwd(), 'node_modules', 'prisma', 'build', 'index.js');
  execFileSync(process.execPath, [prismaCli, 'migrate', 'deploy'], {
    env: { ...process.env, ...env },
    stdio: 'pipe',
  });
}
