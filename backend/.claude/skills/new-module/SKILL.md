---
name: new-module
description: Scaffold a new API feature module (routes, controller, service, schema) that follows this repo's architecture. Use when adding a new resource or endpoint group.
---

# New module

Copy the shape of `src/modules/users` exactly. Read it first.

## Steps

1. **Model** (if needed): follow the `prisma-change` skill. Add `@@index` for every filter, sort and relation column.
2. **Schema** `src/modules/<name>/<name>.schema.ts`
   - `create<Name>Body` with `.strict()`, every string has `.max()`.
   - `update<Name>Body = create<Name>Body.partial().strict().refine(non-empty)`.
   - `list<Name>Query = paginationQuery.extend({...})`.
   - Reuse `utils/validators.ts`. Export `z.infer` types.
3. **Service** `<name>.service.ts`
   - A `<name>Select` constant with only the fields clients need.
   - `list` uses `toSkipTake` + `paginated` and `prisma.$transaction([findMany, count])`.
   - Ownership check in the service (404 when not allowed). Admin override via `can(role, '<perm>')`.
   - Throw `ApiError`. No `req`/`res`.
4. **Controller** `<name>.controller.ts`: parse with the schemas, call the service, `res.status(...).json(...)`. 204 for empty responses. No Prisma.
5. **Routes** `<name>.routes.ts`: `doc({...})` directly above every route. `authenticate` / `authorize('<perm>')` where needed. Rate limiter for sensitive actions.
6. **Permissions**: new ones go in `src/config/roles.ts` and are granted to roles there.
7. **Mount** in `src/routes.ts`.
8. Add example calls to `requests.http`.
9. Run `npm run check`, then the `security-review` skill on your diff.

## Don't

- Add files the users module doesn't have (no repositories, DTO classes, base classes, index barrels).
- Skip pagination on a list endpoint.
