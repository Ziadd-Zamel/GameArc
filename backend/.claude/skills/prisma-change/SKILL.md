---
name: prisma-change
description: Safely change the database schema (add or modify Prisma models, fields, relations, indexes) and create a migration. Use for any edit to prisma/schema.prisma.
---

# Prisma schema change

## Steps

1. Edit `prisma/schema.prisma`:
   - id `String @id @default(uuid())`, `createdAt DateTime @default(now())`, `updatedAt DateTime @updatedAt`.
   - `@@map("snake_case_plural")` on every model.
   - Limit text size where it matters (`@db.VarChar(n)`), match Zod `.max()`.
   - Relations: set `onDelete` explicitly. Add `@@index` on the foreign key.
   - Add `@@index` for every column used in `where` / `orderBy`. Composite index order = filter first, then sort (e.g. `@@index([published, createdAt])`).
   - Secrets/tokens are stored hashed (`tokenHash String @unique`).
2. `npx prisma format && npx prisma validate`
3. `npm run db:migrate -- --name <snake_case_description>`
4. Read the generated SQL in `prisma/migrations/`. Watch for:
   - dropped columns or tables (data loss): stop and confirm with the user
   - `NOT NULL` column added to a non-empty table without a default
   - long locks on big tables (new index on large table: consider `CREATE INDEX CONCURRENTLY` in a manual migration)
5. Update `select` constants in services so new sensitive fields are never returned by accident.
6. `npm run check`.

## Never

- Edit a migration that has already been applied anywhere.
- Run `db:reset` or `migrate reset` on shared or production data (local throwaway `*_test` databases only).
- Use `prisma db push` for changes that should be in history.
