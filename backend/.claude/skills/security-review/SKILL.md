---
name: security-review
description: Review a change or the codebase for security and performance problems using this repo's rules. Use before finishing any change to auth, permissions, user data, queries or configuration.
---

# Security + performance review

Get the diff (`git diff` or the files changed). Check each item; report only real findings as
`file:line — problem — fix`, most severe first. No findings = say so in one line.

## Security

- [ ] Every input parsed with Zod in the controller; body schemas `.strict()`; strings have `.max()`
- [ ] Protected routes have `authenticate` and the right `authorize('perm')`
- [ ] Ownership checked in the service for user-owned resources (404 when not allowed)
- [ ] No `password` or token hash in any response (`publicUserSelect` / explicit `select`)
- [ ] No `$queryRawUnsafe` / `$executeRawUnsafe` with user input
- [ ] Tokens random (`generateToken`) and stored hashed (`hashToken`); one-time use is atomic
- [ ] Login / reset / lookup flows don't reveal whether an account exists
- [ ] Sensitive endpoints rate limited
- [ ] No `process.env` outside `config/env.ts`; new vars validated and in `.env.example`
- [ ] No secrets in logs; new secret field names added to logger `redact`
- [ ] Error responses don't leak stack traces, SQL or internal ids in production
- [ ] helmet, CORS allow-list, body limit, `no-store`, JWT `algorithms` unchanged or stricter
- [ ] New dependency? Justified, maintained, no install scripts surprises

## Performance

- [ ] Only needed columns selected
- [ ] List endpoints paginated, page + count in one transaction
- [ ] No queries inside loops (N+1)
- [ ] Indexes exist for new `where` / `orderBy` / relation columns
- [ ] Independent awaits run with `Promise.all`
- [ ] No sync/CPU-heavy work on the request path; slow side effects in background
