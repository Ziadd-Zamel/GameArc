# Local development and testing

## Environments

Two lasting environments, each with its own database, secrets and image folder. A computer has none.

| Environment     | Runs                                                   | Branch | For                                                                                                              |
| --------------- | ------------------------------------------------------ | ------ | ---------------------------------------------------------------------------------------------------------------- |
| **Development** | https://dev.gamearck.com, https://dev.api.gamearck.com | `dev`  | **The source of truth for the catalogue**: products, prices, texts, SEO, pictures. Test orders, sandbox payments |
| **Production**  | https://gamearck.com, https://api.gamearck.com         | `main` | Real customers, payments and purchases. Its catalogue is published from Development                              |

- Code: computer → `dev` → `main`. Catalogue: Development → Production ([CATALOGUE_MIGRATION.md](CATALOGUE_MIGRATION.md)).
- Never point anything local at Production: the store and dashboard refuse its API address.
- No remote database is reachable or needed from a computer. Postgres is never published.

## Working on the store or the dashboard

They run on your computer and use the Development API, so you see and edit the real Development catalogue. No backend, Postgres or Docker.

1. Copy `.env.example` to `.env.local` in `frontend-store/` and `frontend/`. The values are ready; only `NEXTAUTH_SECRET` (dashboard) needs a random string of your own.
2. Start either one:

   ```powershell
   npm --prefix frontend-store run dev
   ```

   ```powershell
   npm --prefix frontend run dev
   ```

   Store: http://localhost:3002. Dashboard: http://localhost:3001 (sign in with your Development staff account).

- **Edits are real on Development.** A price saved in the local dashboard is saved for everyone on Development.
- **Sign-in needs no CORS or cookie changes.** The browser talks only to `localhost`; the app's own server calls the API and keeps the tokens in httpOnly cookies. Never add `localhost` to Development's `CORS_ORIGIN`.
- **Images** are uploaded through the Development API into its `dev/` folder. No R2 key is needed on a computer.
- **Paying** opens Cashly's sandbox and returns to https://dev.gamearck.com, not to localhost: sign in there to see the order.
- Your requests count in Development's rate limits under your own IP. Leave `STORE_SERVER_KEY` empty.
- The first load of a page is slow (pictures are fetched and resized once); a picture that timed out loads on refresh.

## Working on the backend

A local backend runs on a throwaway PostgreSQL database with made-up data. It refuses to start on any other database (it must be local, with a name ending in `_test` or `_ci`), with R2 keys, or with a live Cashly key.

1. Copy `backend/.env.example` to `backend/.env` and set `JWT_ACCESS_SECRET`. Leave supplier, payment and R2 keys empty: the tests use fakes.
2. Create the database, fill it and start:

   ```powershell
   npm --prefix backend run db:deploy
   ```

   ```powershell
   npm --prefix backend run db:seed
   ```

   ```powershell
   npm --prefix backend run dev
   ```

3. To see it in the store or dashboard, set `API_URL=http://localhost:3000/api/v1` in that app's `.env.local` for the moment, then put Development back.

A database change: `npm run db:migrate -- --name <what_changed>` on that database, commit the migration, and the pull request to `dev` applies it to Development. All `db:*` commands check the database first. Call them, not `npx prisma` directly. The seed makes test accounts only; it is not a catalogue.

## Checking your work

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

3. **Docker Desktop** (or your own PostgreSQL 17), for backend work only. Both databases are throwaway, and separate:

   | Database        | Compose file              | Port           | Name                 |
   | --------------- | ------------------------- | -------------- | -------------------- |
   | local backend   | `docker-compose.yml`      | 127.0.0.1:5432 | `gamearc_local_test` |
   | automated tests | `docker-compose.test.yml` | 127.0.0.1:5433 | `gamearc_test`       |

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
