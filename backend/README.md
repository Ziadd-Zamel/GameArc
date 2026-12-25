# Node + Express + TypeScript + Prisma + PostgreSQL Starter

A REST API starter built around two priorities, in this order:

1. **Security**
2. **Performance**

Everything else stays simple. No fluff.

## Quick start

Only for building backend features, on a throwaway database with made-up data. The store and dashboard use the Development API instead: [`docs/DEVELOPMENT.md`](../docs/DEVELOPMENT.md).

```bash
npm install                        # also runs prisma generate + sets up git hooks
cp .env.example .env               # set JWT_ACCESS_SECRET
docker compose up -d db            # throwaway Postgres on localhost:5432
npm run db:deploy                  # creates the tables
npm run db:seed                    # admin@example.com / user@example.com — Password123!
npm run dev
```

- API: http://localhost:3000/api/v1
- Docs (Swagger, dev only): http://localhost:3000/docs
- Try requests: `requests.http` (VS Code REST Client)

## Security

| What                | How                                                                                                                                                              |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Passwords           | scrypt from `node:crypto` (OWASP parameters), constant-time compare, no native deps                                                                              |
| Access tokens       | JWT, customers 7 days / staff 15 min, bound to a server-side session checked on every request (block, logout, role change: immediate); algorithm + issuer pinned |
| Refresh tokens      | random 384-bit, stored as SHA-256 hash, rotated on every use (customers 15 days, staff 7), reuse ⇒ all sessions revoked                                          |
| Email codes         | 6 digits, HMAC-hashed, 10 min, 5 tries, single use, 60 s resend, hourly cap; see docs/AUTH_AND_CHECKOUT_API.md                                                   |
| Password reset      | random single-use tokens, hashed, short expiry, atomic consume, only newest link works                                                                           |
| Account enumeration | login takes the same time for unknown emails; forgot-password always returns 204                                                                                 |
| Sessions            | password change/reset ends every session; `logout-all` endpoint                                                                                                  |
| Authorization       | permission-based (`config/roles.ts`), ownership checks return 404                                                                                                |
| Input               | Zod on every body/query/param, `.strict()` (no mass assignment), max lengths, 100 kb body limit, simple query parser                                             |
| Output              | password never selected for responses, `Cache-Control: no-store` on API, no stack traces in prod                                                                 |
| Rate limits         | API 300/min, auth 50/15 min, failed logins 10/15 min, emails 5/hour                                                                                              |
| HTTP                | helmet headers, CORS allow-list (`*` refused in prod), request timeouts (slowloris), safe `trust proxy`                                                          |
| Config              | env validated at startup; app refuses to start with weak/missing secrets                                                                                         |
| Logs                | pino with redaction of auth headers, passwords and tokens; request ids                                                                                           |
| Docker              | non-root, read-only filesystem, `no-new-privileges`, Postgres bound to localhost                                                                                 |
| AI agents           | `.env` blocked from Claude Code and Cursor; destructive DB commands denied                                                                                       |

## Performance

- pino (fastest Node logger), gzip compression, CORS preflight cached
- scrypt runs on the thread pool, never blocking the event loop
- Every query selects only needed fields; lists paginated (max 100) with page + count in one transaction
- Indexes on every foreign key, filter and sort column
- Emails sent in the background, pooled SMTP connections
- Prisma connection pool via `connection_limit`; keep-alive tuned for load balancers
- Optional multi-core with `CLUSTER_WORKERS` (built-in `node:cluster`, auto-restarts dead workers)

When you run more than one process or container, move rate limiting to a shared store (e.g. `rate-limit-redis`).

## Project structure

```
prisma/              schema.prisma, seed.ts
src/
  config/            env.ts, roles.ts
  docs/              OpenAPI from Zod schemas + Swagger UI
  lib/               prisma, logger, password, tokens, mailer
  middlewares/       auth, rate-limit, security, error-handler
  modules/
    auth/            register, login, admin login, refresh, logout(-all), forgot/reset password, email verification, account recovery
    users/           me, change password, admin CRUD, block/unblock — reference module, copy it for new features
    health/          liveness + readiness
  utils/             api-error, pagination, validators
  routes.ts  app.ts  server.ts
```

Each module: `x.routes.ts` (wiring + docs) → `x.controller.ts` (validate, respond) → `x.service.ts` (logic + Prisma) + `x.schema.ts` (Zod).

## Working with AI agents

The same rules apply to Claude Code, Cursor, Codex and Copilot:

| File                    | For                                                                                |
| ----------------------- | ---------------------------------------------------------------------------------- |
| `AGENTS.md`             | The single source of truth: priorities, architecture, security + performance rules |
| `CLAUDE.md`             | Claude Code (imports AGENTS.md)                                                    |
| `.claude/skills/`       | `new-module`, `prisma-change`, `security-review`                                   |
| `.claude/agents/`       | `security-reviewer`, `performance-reviewer` (read-only subagents)                  |
| `.claude/settings.json` | allowed commands; `.env` and DB resets blocked                                     |
| `.cursor/rules/`        | Cursor rules (always-on + scoped to modules and Prisma)                            |
| `.cursorignore`         | keeps `.env` out of Cursor                                                         |

## Scripts

| Command                                      |                                         |
| -------------------------------------------- | --------------------------------------- |
| `npm run dev`                                | dev server with reload                  |
| `npm run build` / `npm start`                | compile / run                           |
| `npm run check`                              | typecheck + lint + format check         |
| `npm run db:migrate`                         | create + apply migration                |
| `npm run db:deploy`                          | apply migrations (local test database)  |
| `npm run db:seed` / `db:studio` / `db:reset` | seed / GUI / reset (dev only)           |
| `npm run test:db:up` / `test:db:down`        | test Postgres on 127.0.0.1:5433         |
| `npx vitest run test/<file>.test.ts`         | one test file                           |
| `npm test` / `npm run test:coverage`         | full suite / with coverage              |
| `npm run verify:fast`                        | changed files + related tests           |
| `npm run verify`                             | checks for what changed: before pushing |
| `npm run verify:docker`                      | optional CI-like run in Docker          |

Checks run in GitHub Actions on every pull request (`.github/workflows/ci.yml`): that's the full, authoritative check.
Run `npm run verify` before pushing. Details and timings: [`docs/DEVELOPMENT.md`](../docs/DEVELOPMENT.md).

## Production

Development and Production run on Coolify from `docker-compose.prod.yml`: [`docs/COOLIFY_DEPLOYMENT.md`](../docs/COOLIFY_DEPLOYMENT.md).

Checklist: strong `JWT_ACCESS_SECRET`, real `CORS_ORIGIN`, SMTP settings, correct `TRUST_PROXY`, `STORE_SERVER_KEY` (same value in the store), HTTPS at your proxy, committed `prisma/migrations`. Swagger is off in production.
