# Cross-project conventions

Single source of truth for defaults shared across all projects. Edit this file, then run
`node scripts/sync.js` to push it into every registered repo's AGENTS.md.

Do not edit the generated block inside a project's AGENTS.md directly — changes will be
overwritten on the next sync. Repo-specific content belongs outside the marked block.

## Active projects
- **Second Run** — Melbourne cinema screening finder, expanding to "Where and When" (all
  Melbourne events). Next.js, Turso/Drizzle.
- (add new projects here as they start — one line each: name, purpose, repo path)

## Default stack — use these unless there's a real reason not to
- **Framework**: Next.js (App Router), React
- **Styling**: CSS Modules (not Tailwind, not styled-components)
- **DB**: SQLite via Drizzle ORM; Turso (libSQL) in production, local better-sqlite3 in dev
- **Package manager**: pnpm
- **Email**: Resend for transactional email
- **Scheduled jobs**: GitHub Actions on a cron

Before introducing a new framework/library/service, check this list first. If nothing here
fits, pick the best tool for the job, then add it here so the next project benefits too.

## Shared components
- Unified footer — used across all products for visual consistency and cross-linking.
  Canonical source: [not yet consolidated — currently duplicated per repo]

## Shared infrastructure
- No shared database yet. When a product needs to read/write another product's data, treat
  that as a deliberate design decision (ownership, access pattern), not a quick cross-repo
  connection.

## Rationale / decision history
Longer "why we chose X over Y" writeups live in this repo under `/decisions/` — add one file
per significant decision rather than expanding this file indefinitely.

## Session start check (applies in every project, automatically)
At the start of any session in any repo, if `../mikedoescodes/PENDING_REVIEW.md` has entries:
- **Unambiguous items** (e.g. a new dependency that clearly fits an existing category) —
  promote it into this file yourself, delete the entry from PENDING_REVIEW.md, mention what
  you did in one line, and move on. Don't wait to be asked.
- **Ambiguous items** (e.g. a shared component changed and it's unclear if that's a real
  convention update or a one-off) — surface a one-line note and ask, but don't block starting
  the actual work the user came to do.
- If you promote anything, run `node ../mikedoescodes/scripts/sync.js` afterward so the change
  propagates to other repos too.
- If PENDING_REVIEW.md is empty or doesn't exist, say nothing — no need to report "all clear."

