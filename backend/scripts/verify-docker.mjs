// npm run verify:docker: the CI backend job (Node 22, Linux, Postgres 17) on the last commit, in Docker.
// Optional: GitHub Actions is the authoritative full check. Uses no bind mount (slow on Windows) and no .env:
// the source comes from `git archive HEAD`, every value is a dummy, and the database is a throwaway container.
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const NET = 'ga-verify-net';
const PG = 'ga-verify-pg';
const IMAGE = 'gamearc-api-verify';
const repo = path.resolve(import.meta.dirname, '../..');
const DB_URL = 'postgresql://ci:ci@postgres:5432/gamearc_ci?schema=public';

const run = (cmd, args, opts = {}) => {
  const r = spawnSync(cmd, args, { stdio: 'inherit', ...opts });
  if (r.status !== 0) throw new Error(`${cmd} ${args.slice(0, 2).join(' ')} failed`);
};
const quiet = (cmd, args) => spawnSync(cmd, args, { stdio: 'ignore' });

const CI_STEPS = [
  'npx prisma validate',
  'npm run typecheck',
  'npm run lint',
  'npm run format:check',
  'npm run build',
  'npx prisma migrate deploy',
  'npx prisma migrate diff --from-url "$DATABASE_URL" --to-schema-datamodel prisma/schema.prisma --exit-code',
  'npm run test:coverage',
].join(' && ');

const started = Date.now();
const context = mkdtempSync(path.join(tmpdir(), 'ga-verify-'));
try {
  const status = execFileSync('git', ['status', '--porcelain', '--', '.'], { encoding: 'utf8' }).trim();
  if (status) console.log('Note: uncommitted changes are not included (this checks the last commit).\n');

  // Build context = committed backend files only, copied to a temp folder (never the working tree)
  const tar = execFileSync('git', ['-c', 'core.autocrlf=false', 'archive', '--format=tar', 'HEAD:backend'], {
    // From the repo root (in a subfolder it takes only that folder's part); LF endings exactly as committed
    cwd: repo,
    maxBuffer: 512 * 1024 * 1024,
  });
  execFileSync('tar', ['-xf', '-'], { input: tar, cwd: context }); // no path argument: GNU and Windows tar both work
  run('docker', ['build', '-f', path.join(context, 'test/docker/Dockerfile.verify'), '-t', IMAGE, context], {
    env: { ...process.env, DOCKER_BUILDKIT: '1' },
  });

  quiet('docker', ['rm', '-f', PG]);
  quiet('docker', ['network', 'create', NET]);
  run(
    'docker',
    [
      'run',
      '-d',
      '--name',
      PG,
      '--network',
      NET,
      '--network-alias',
      'postgres',
      '-e',
      'POSTGRES_USER=ci',
      '-e',
      'POSTGRES_PASSWORD=ci',
      '-e',
      'POSTGRES_DB=gamearc_ci',
      '--health-cmd',
      'pg_isready -U ci -d gamearc_ci',
      '--health-interval',
      '2s',
      'postgres:17-alpine',
    ],
    { stdio: 'ignore' },
  );
  for (let i = 0; i < 60; i++) {
    const h = spawnSync('docker', ['inspect', '-f', '{{.State.Health.Status}}', PG], { encoding: 'utf8' });
    if (h.stdout.trim() === 'healthy') break;
    await new Promise((r) => setTimeout(r, 1000));
  }

  run('docker', [
    'run',
    '--rm',
    '--network',
    NET,
    '-e',
    `DATABASE_URL=${DB_URL}`,
    '-e',
    `TEST_DATABASE_URL=${DB_URL}`,
    '-e',
    'JWT_ACCESS_SECRET=ci-only-dummy-value-not-a-secret-0000000000',
    IMAGE,
    'sh',
    '-c',
    CI_STEPS,
  ]);
  console.log(`\nverify:docker passed in ${Math.round((Date.now() - started) / 1000)} s`);
} catch (err) {
  console.error(`\nverify:docker FAILED: ${err.message}`);
  process.exitCode = 1;
} finally {
  rmSync(context, { recursive: true, force: true });
  quiet('docker', ['rm', '-f', PG]);
  quiet('docker', ['network', 'rm', NET]);
}
