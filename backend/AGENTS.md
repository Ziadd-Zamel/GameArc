# AGENTS.md

Rules for every AI coding agent (Claude Code, Cursor, Codex, Copilot) and every human working on this repo.
This is the single source of truth. Tool-specific files only point here.

## Priorities (in this order)

1. **Security.** When security and anything else conflict, security wins.
2. **Performance.** Second only to security.
3. **Simplicity.** The smallest change that does the job. No fluff.

## No fluff

- Do only what was asked. No speculative features, abstractions, config options or "future-proofing".
- No new dependency unless Node or an existing dependency can't do it. Say why if you add one.
- No comments that restate code. Comment only the _why_ (security or performance reasons especially).
- Verify with `npm run verify` (checks + tests for what changed; see `../docs/DEVELOPMENT.md`), plus `requests.http` / Swagger (`/docs`).
- Don't rewrite working code for style. Match the existing patterns exactly.

## Stack

Node 22, Express 5, TypeScript (strict), Prisma 6 + PostgreSQL, Zod, pino, scrypt (node:crypto), JWT.

## Architecture

```
src/
  config/      env.ts (validated env), roles.ts (permissions)
  docs/        OpenAPI generated from Zod schemas
  lib/         prisma, logger, password, tokens, mailer
  middlewares/ auth, rate-limit, security, error-handler
  modules/<feature>/
    <feature>.routes.ts      wiring: path + middlewares + doc()
    <feature>.controller.ts  parse input with Zod, call service, send response
    <feature>.service.ts     business logic + Prisma
    <feature>.schema.ts      Zod schemas + inferred types
  utils/       api-error, pagination, validators
  routes.ts    mounts modules under /api/v1
  app.ts       express app
  server.ts    listen, cluster, graceful shutdown
```

`src/modules/users` is the reference module. New features copy its shape.

### Layer rules

| Layer      | May                                                                                     | Must not                                |
| ---------- | --------------------------------------------------------------------------------------- | --------------------------------------- |
| routes     | attach `authenticate`, `authorize(...)`, rate limiters; call `doc()` for every route    | contain logic                           |
| controller | `schema.parse(req.body / req.query / req.params)`, call service, set status, `res.json` | import `prisma`, contain business logic |
| service    | use `prisma`, throw `ApiError`, call other services                                     | touch `req` / `res`                     |
| schema     | Zod schemas, `z.infer` types                                                            | import services                         |

- Express 5 forwards async errors: never write try/catch just to call `next(err)`, never add `asyncHandler`.
- Throw `ApiError.badRequest/unauthorized/forbidden/notFound/conflict`. Zod and Prisma errors are mapped centrally.
- Error response shape is always `{ "error": { "message": string, "details"?: unknown } }`.
- Relative imports, named exports (routers are the only default exports).
- Files: kebab-case. Zod schemas: `createXBody`, `updateXBody`, `listXQuery`.

## Security rules (must)

- **Validate every input** with Zod in the controller. Body schemas use `.strict()` (blocks mass assignment like `"role": "ADMIN"`).
- Reuse `utils/validators.ts` (`emailField`, `passwordField`, `idParams`). Every string has a `.max()`.
- **Never return secrets.** Users are returned only through `publicUserSelect`. Never select `password` for a response.
- **Authorization on every protected route**: `authenticate` then `authorize('perm')`. Permissions live in `config/roles.ts`, never hardcode role checks.
- **Ownership checks** in the service: load the record with its owner id, and throw `ApiError.notFound` when the caller is neither the owner nor holds the right permission. Return 404, not 403, for resources the user can't see.
- **Raw SQL**: only tagged `prisma.$queryRaw\`...\``. Never `$queryRawUnsafe`/`$executeRawUnsafe` with user input.
- Passwords: `lib/password.ts` only. Tokens: `generateToken()` and store `hashToken()`, never plain tokens.
- One-time actions must be atomic (`updateMany` with a condition and check `count`), see `consumeOneTimeToken`.
- Anything that can reveal whether an account exists (login, forgot password) gives the same response and timing.
- New sensitive endpoints (auth, email, payments) get a rate limiter from `middlewares/rate-limit.ts`.
- New env vars go in `config/env.ts` (validated) and `.env.example`. Never read `process.env` elsewhere. Never commit `.env`.
- Never log secrets. New secret field names go in the `redact` list in `lib/logger.ts`.
- Don't weaken: helmet, CORS allow-list, body limit, `query parser: simple`, `no-store`, JWT algorithm pinning.

## Performance rules (must)

- **Select only needed fields** (`select`, not full rows; avoid `include` of whole relations).
- **Every list is paginated** with `utils/pagination.ts` (max 100). Run page + count in one `prisma.$transaction([...])`.
- **No N+1**: never query inside a loop. Use `include`/`select` on relations, `in` filters, or `createMany`.
- **Index** every column used in `where`, `orderBy` or a relation (`@@index` in schema.prisma).
- Independent async work runs in parallel (`Promise.all`), not sequential awaits.
- Never block the event loop: no sync crypto/fs/zlib in requests, no big JSON in memory, no CPU loops.
- Slow side effects (emails) run in the background: `sendMailInBackground`.
- Bulk writes: `createMany` / `updateMany`, not loops.
- `contains` search is fine for small tables; for large ones use Postgres full-text search or `pg_trgm`.

## Database

- Edit `prisma/schema.prisma`, then `npm run db:migrate -- --name <what_changed>`. Commit the migration.
- Never edit an applied migration. Never run `db:reset` against shared or production data.
- Only Development and Production are lasting databases, and only their own servers reach them. Local work uses a throwaway database (local host, name ending in `_test` or `_ci`); `config/env.ts` and every `db:*` command refuse others. Use those commands, never `npx prisma migrate`/`db push` directly.
- Catalogue data (products, prices, texts, images) is edited on Development and published with `ops/catalogue` (`docs/CATALOGUE_MIGRATION.md`). Never by seed, migration or a local database. A new catalogue table must be added there too.
- Tables `snake_case` via `@@map`, fields camelCase, ids `uuid()`, always `createdAt` / `updatedAt`.

## Commands

```bash
npm run dev          # dev server with reload (throwaway local database)
npm run check        # typecheck + lint + format check: must pass before you finish
npm run db:migrate   # after schema changes
npm run db:studio    # browse data
```

## Definition of done

1. `npm run check` passes.
2. Every new route has `doc()`, validation, and the right `authenticate` / `authorize`.
3. Schema changes have a committed migration and indexes.
4. You re-read the diff against the security and performance rules above.
