// Local checks before a push, chosen by what changed since origin/main (committed, staged, unstaged, untracked).
//   npm run verify         LOCAL: full backend checks + full test suite when backend changed; frontend typecheck
//                          + lint when frontend (or frontend-store) changed. A fresh test database when prisma/ changed.
//   npm run verify:fast    FAST: typecheck, lint/format of changed files, only the tests related to them.
//   --build                also build (backend tsc build / frontend and frontend-store next build).
// GitHub Actions stays the full, authoritative check (coverage, Docker images, clean installs).
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';

const args = new Set(process.argv.slice(2));
const FAST = args.has('--fast');
const BUILD = args.has('--build');
const backend = path.resolve(import.meta.dirname, '..');
const repo = path.resolve(backend, '..');
const frontend = path.join(repo, 'frontend');
const store = path.join(repo, 'frontend-store');
const TEST_DB_URL = 'postgresql://ci:ci@127.0.0.1:5433/gamearc_test?schema=public';

const git = (...a) => execFileSync('git', a, { cwd: repo, encoding: 'utf8' }).trim();
const lines = (s) =>
  s
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

function changedFiles() {
  let base = 'origin/main';
  try {
    base = git('merge-base', 'origin/main', 'HEAD');
  } catch {
    console.log('No origin/main found: checking everything.');
    return null;
  }
  return [
    ...new Set([
      ...lines(git('diff', '--name-only', base, 'HEAD')),
      ...lines(git('diff', '--name-only', 'HEAD')),
      ...lines(git('ls-files', '--others', '--exclude-standard')),
    ]),
  ];
}

const timings = [];
function step(name, cmd, cmdArgs, cwd = backend) {
  const t = Date.now();
  process.stdout.write(`\n> ${name}\n`);
  // npm/npx are .cmd files on Windows: they need a shell. Arguments are fixed strings or git file names (quoted).
  const line = [cmd, ...cmdArgs.map((a) => (/[\s"?&*]/.test(a) ? `"${a.replace(/"/g, '')}"` : a))].join(' ');
  const r = spawnSync(line, { cwd, stdio: 'inherit', shell: true });
  const s = ((Date.now() - t) / 1000).toFixed(1);
  timings.push(`${r.status === 0 ? 'ok  ' : 'FAIL'} ${s.padStart(6)} s  ${name}`);
  if (r.status !== 0) {
    report();
    console.error(`\n${name} failed.`);
    process.exit(1);
  }
}
function report() {
  console.log(`\n${timings.join('\n')}`);
}

const files = changedFiles();
const all = files === null;
const under = (dir) => (all ? [] : files.filter((f) => f.startsWith(dir)));
const backendFiles = under('backend/');
const frontendFiles = under('frontend/');
const storeFiles = under('frontend-store/');
const backendChanged = all || backendFiles.length > 0;
const frontendChanged = all || frontendFiles.length > 0;
const storeChanged = all || storeFiles.length > 0;
const prismaChanged = all || backendFiles.some((f) => f.startsWith('backend/prisma/'));
const dockerChanged =
  all ||
  files.some((f) =>
    /^(backend\/Dockerfile|frontend\/Dockerfile|frontend-store\/Dockerfile|backend\/\.dockerignore|frontend\/\.dockerignore|frontend-store\/\.dockerignore|docker-compose\.prod\.yml|backend\/package-lock\.json|frontend\/package-lock\.json|frontend-store\/package-lock\.json|\.github\/workflows\/ci\.yml)$/.test(
      f,
    ),
  );

console.log(
  `${FAST ? 'FAST' : 'LOCAL'} verify: ${all ? 'everything' : `${files.length} changed file(s)`}` +
    ` (backend ${backendChanged ? 'yes' : 'no'}, frontend ${frontendChanged ? 'yes' : 'no'}, store ${storeChanged ? 'yes' : 'no'}, prisma ${prismaChanged ? 'yes' : 'no'})`,
);
if (!backendChanged && !frontendChanged && !storeChanged) {
  console.log('Nothing to check outside docs/CI files. GitHub Actions runs the rest.');
  process.exit(0);
}

const started = Date.now();
const env = { ...process.env, TEST_DATABASE_URL: process.env.TEST_DATABASE_URL ?? TEST_DB_URL };
process.env.TEST_DATABASE_URL = env.TEST_DATABASE_URL;

if (backendChanged) {
  // Paths relative to backend/, existing files only (deleted files have nothing to check)
  const rel = backendFiles
    .map((f) => f.slice('backend/'.length))
    .filter((f) => existsSync(path.join(backend, f)));
  const code = rel.filter((f) => /\.(ts|mts|mjs|js)$/.test(f));

  if (prismaChanged) step('Prisma schema valid', 'npx', ['prisma', 'validate']);
  step('Typecheck (backend)', 'npm', ['run', 'typecheck']);

  if (FAST && !all) {
    if (code.length) step('Lint changed files', 'npx', ['eslint', ...code]);
    if (rel.length) step('Format changed files', 'npx', ['prettier', '--check', '--ignore-unknown', ...rel]);
    const testInputs = code.filter((f) => f.startsWith('src/') || f.startsWith('test/'));
    if (testInputs.length) {
      step('Related tests', 'npx', ['vitest', 'related', '--run', '--passWithNoTests', ...testInputs]);
    }
  } else {
    step('Lint (backend)', 'npm', ['run', 'lint']);
    // Like CI, which only sees committed files: skip what git ignores (scratch files such as *.tmp.ts)
    step('Format check (backend)', 'npx', [
      'prettier',
      '--check',
      '.',
      '--ignore-path',
      '../.gitignore',
      '--ignore-path',
      '.gitignore',
      '--ignore-path',
      '.prettierignore',
    ]);
    if (BUILD) step('Build (backend)', 'npm', ['run', 'build']);
    // A changed schema or migration gets a brand-new database: migrations from another branch can't hide a problem
    if (prismaChanged) step('Fresh test database', 'npm', ['run', 'test:db:reset']);
    else step('Test database up', 'npm', ['run', 'test:db:up']);
    step('Full test suite (applies all migrations first)', 'npx', ['vitest', 'run']);
    if (prismaChanged) {
      step('No missing migration', 'npx', [
        'prisma',
        'migrate',
        'diff',
        '--from-url',
        env.TEST_DATABASE_URL,
        '--to-schema-datamodel',
        'prisma/schema.prisma',
        '--exit-code',
      ]);
    }
  }
}

if (frontendChanged) {
  step('Typecheck (frontend)', 'npm', ['run', 'typecheck'], frontend);
  step('Lint (frontend)', 'npm', ['run', 'lint'], frontend);
  if (BUILD) step('Build (frontend)', 'npm', ['run', 'build'], frontend);
}

if (storeChanged) {
  step('Typecheck (store)', 'npm', ['run', 'typecheck'], store);
  step('Lint (store)', 'npm', ['run', 'lint'], store);
  if (BUILD) step('Build (store)', 'npm', ['run', 'build'], store);
}

report();
console.log(`\nAll checks passed in ${((Date.now() - started) / 1000).toFixed(0)} s.`);
if (!FAST) console.log('Not run here (CI runs them): coverage, clean npm ci, Docker image builds.');
if (dockerChanged)
  console.log('Docker-related files changed: CI will build the images. Optional: npm run verify:docker');
