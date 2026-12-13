# Local development and testing

Three levels of checking. Pick the smallest one that covers your change; GitHub Actions always runs the full one.

| Level     | When                       | Command (in `backend/`)                                | Typical time\* |
| --------- | -------------------------- | ------------------------------------------------------ | -------------- |
| **FAST**  | while coding               | `npx vitest run test/<file>.test.ts`                   | ~10 s          |
|           |                            | `npm run verify:fast`                                  | ~35 s          |
| **LOCAL** | before `git push`          | `npm run verify`                                       | ~40 s          |
| **FULL**  | every pull request (CI)    | GitHub Actions: authoritative, required to merge       | CI             |
| optional  | CI-like run on your laptop | `npm run verify:docker` (last commit, Linux + Node 22) | ~50 s cached   |

\* Measured on the reference Windows laptop, Node native, backend-only change.

## One-time setup

1. **Node 22 natively on Windows** (CI and production use Node 22; `.nvmrc` says 22). Use a version manager so you
   can keep other versions. Recommended: [fnm](https://github.com/Schniz/fnm).

   ```powershell
   winget install Schniz.fnm
   ```

   Add this line to your PowerShell profile (`notepad $PROFILE`), then open a new terminal:

   ```powershell
   fnm env --use-on-cd --shell powershell | Out-String | Invoke-Expression
   ```

   ```powershell
   fnm install 22
   ```

   With `--use-on-cd`, `cd backend` or `cd frontend` switches to Node 22 by itself (it reads `.nvmrc`).
   Keep the repo where it is (`D:\work\GameArc`); WSL isn't needed.

2. **Install dependencies once per lockfile change**, not before every check:

   ```powershell
   cd backend; npm install
   ```

   ```powershell
   cd frontend; npm install
   ```

   ```powershell
   cd frontend-store; npm install
   ```

   Backend, dashboard (`frontend`) and store (`frontend-store`) each keep their own `node_modules`. Never mount a Windows `node_modules` into a Linux
   container. If `npm install` fails at `prisma generate` with `EPERM`, the running dev server holds the Prisma
   engine file: stop `npm run dev` and run it again.

3. **Docker Desktop** for Postgres only. The test database is separate from the dev database:

   | Database | Compose file              | Port           | Name           |
   | -------- | ------------------------- | -------------- | -------------- |
   | dev      | `docker-compose.yml`      | 127.0.0.1:5432 | `app_db`       |
   | tests    | `docker-compose.test.yml` | 127.0.0.1:5433 | `gamearc_test` |

## Commands (run in `backend/`)

| Command                              | What it does                                                                                 |
| ------------------------------------ | -------------------------------------------------------------------------------------------- |
| `npm run test:db:up`                 | start the test Postgres 17 (reused between runs; ~2 s when already running)                  |
| `npm run test:db:down`               | stop and delete it (all test data goes)                                                      |
| `npm run test:db:reset`              | brand-new empty test database (~9 s). Use after switching branches with different migrations |
| `npx vitest run test/auth.test.ts`   | one test file                                                                                |
| `npx vitest run -t "refresh"`        | tests whose name matches                                                                     |
| `npm run test:related -- src/x/y.ts` | the tests that import a source file                                                          |
| `npm run test:watch`                 | re-run affected tests on save                                                                |
| `npm test`                           | full suite                                                                                   |
| `npm run test:coverage`              | full suite + coverage (what CI runs)                                                         |
| `npm run verify:fast`                | FAST: typecheck, lint + format of changed files, related tests                               |
| `npm run verify`                     | LOCAL: see below                                                                             |
| `npm run verify -- --build`          | LOCAL + backend build and/or dashboard and store `next build`                                |
| `npm run verify:docker`              | optional: the CI backend job in Docker, on the last commit                                   |

Every test command needs the test database running (`npm run test:db:up`). `verify` starts it itself.

### What `npm run verify` checks

It compares your branch (commits, staged, unstaged and new files) with `origin/main` and runs only what applies:

| Changed                       | Checks                                                                                       |
| ----------------------------- | -------------------------------------------------------------------------------------------- |
| anything in `backend/`        | typecheck, lint, format check, full test suite (all migrations applied to the test database) |
| `backend/prisma/`             | + `prisma validate`, a **fresh** test database, and the missing-migration check CI runs      |
| anything in `frontend/`       | frontend typecheck + lint (`--build` adds `next build`)                                      |
| anything in `frontend-store/` | store typecheck + lint (`--build` adds `next build`)                                         |
| Dockerfiles, lockfiles, CI    | prints a reminder: CI builds the images; run `npm run verify:docker` if you want it locally  |
| only docs / CI files          | nothing (CI checks them)                                                                     |

Not run locally (CI runs them on every pull request): coverage, a clean `npm ci`, Docker image builds, frontend build.
Run `npm run verify` before every push to a pull request. Merge only when CI is green.

### High-risk changes

For auth, payments, checkout, permissions, orders or the database schema, run `npm run verify` (not only the fast
mode) and read the coverage of that module: `npm run test:coverage`. For Dockerfile or dependency changes, run
`npm run verify:docker` or wait for CI.

## Why it's fast now (and what not to undo)

- **Tests connect to `127.0.0.1`, not `localhost`.** Node tries IPv6 `::1` first; the test container listens on
  IPv4 only, so every connection waited for the fallback. That alone doubled the suite (64 s to 26 s).
- **One real password hash per test file.** `createUser` hashes each test password once with the production scrypt
  settings and reuses it (190 ms per hash was spent ~100 times). Logins in the tests still verify with the real
  scrypt policy; nothing about hashing changed in the app.
- **No Docker bind mounts for npm/tsc/eslint/vitest.** On Windows, a container reading the repo through a bind mount
  is 10-30x slower; that, plus `npm ci` before each run, was most of the old 30-45 minutes.
- **The database stays up between runs.** Each test file empties all tables (`TRUNCATE`, ~50 ms), so reuse is safe.
- **Files run one at a time** against one database (`fileParallelism: false`). Don't turn that off: the integration
  tests share the database.

Safety guards that stay in place: tests refuse any database that isn't local and named `*_test`/`*_ci`, never read
`backend/.env`, use dummy keys only, and block outgoing network.

## Measured timings (reference Windows laptop, backend suite: 9 files, 363 tests)

| Task                                 | Before                                                     | After                                                               |
| ------------------------------------ | ---------------------------------------------------------- | ------------------------------------------------------------------- |
| Full local verification              | 30-45+ min (Docker bind-mount replicas, `npm ci` each run) | `npm run verify`: 41 s                                              |
| Dependency install before each check | `npm ci` in a bind-mounted container: many minutes         | none (once per lockfile)                                            |
| One test file (`auth.test.ts`)       | 13 s                                                       | 10 s                                                                |
| Full suite                           | 45 s                                                       | 28 s                                                                |
| Full suite + coverage                | 47 s                                                       | 28 s                                                                |
| FAST verify                          | n/a                                                        | `npm run verify:fast`: 36 s                                         |
| Optional Docker verification         | 20+ min (backend), frontend 12+ min unfinished             | 47 s cached; ~90 s after a lockfile or schema change (backend only) |

`verify:docker` runs exactly the CI backend steps (prisma validate, typecheck, lint, format check, build, migrations
on an empty Postgres 17, missing-migration check, tests with coverage) inside a Node 22 Linux image built from the
last commit. The npm layer is cached until `package-lock.json` or `schema.prisma` changes. It leaves one local image
(`gamearc-api-verify`, ~1 GB); remove it with `docker image rm gamearc-api-verify`. The frontend is not part of it:
CI builds it.
