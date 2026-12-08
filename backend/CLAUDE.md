@AGENTS.md

## Claude Code

- Skills in `.claude/skills/`: `new-module`, `prisma-change`, `security-review`. Use them for those tasks.
- Subagents in `.claude/agents/`: run `security-reviewer` then `performance-reviewer` on any change touching auth, permissions, user data or database queries.
- Run `npm run check` before saying a task is done.
