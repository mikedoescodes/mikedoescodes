# mikedoescodes

Single source of truth for conventions shared across all my projects. Nothing in here is tied
to any particular AI coding tool — it's plain markdown read via AGENTS.md, which most coding
agents already read automatically at the start of a session.

## How it works
1. `CONVENTIONS.md` — edit this when a cross-project decision changes (new default stack
   choice, a shared component gets consolidated, etc).
2. `projects.json` — the list of repos to keep in sync, as relative paths (assumes this repo
   is checked out as a sibling of your other project repos — adjust paths if not).
3. Run `node scripts/sync.js` after editing CONVENTIONS.md. It writes the current content into
   a clearly marked block at the top of each project's AGENTS.md, leaving everything else in
   that file untouched.

## Adding a new project
1. Add it to `projects.json`.
2. Run the sync script — it'll create AGENTS.md in the new repo if one doesn't exist yet, and
   install the pre-push hook.
3. Add repo-specific plans/notes below the marked block in that repo's AGENTS.md, same as
   always.

## Why this shape
- **Not tool-specific**: AGENTS.md is a convention read by multiple coding agents, not one
  vendor's config file.
- **Not machine-specific**: it's a normal git repo — clone it anywhere, sync works the same.
- **No silent drift**: the marked block makes it obvious what's shared vs. repo-specific, and
  re-running sync.js after a CONVENTIONS.md change keeps every repo current in one command.

## The pre-push hook (one-time setup per project)
`scripts/sync.js` copies `.githooks/pre-push` into each project and points git at it
(`git config core.hooksPath .githooks`). On every push it rewrites that project's section of
`PROJECTS.md` (its dependency list) and does nothing else; it never blocks a push.

Until 2026-12-08 it also queued "new dependency" and "shared footer changed" lines in a
`PENDING_REVIEW.md` for agents to triage at session start. That was retired: the queue only
collected noise, and the Hub (`../hub`) is where cross-project attention goes.

## Later, optional
Wire `scripts/sync.js` into a GitHub Action in this repo that runs on push and opens a PR
against each downstream repo automatically — worth doing once conventions are changing often
enough that remembering to run it manually becomes a real chore, not before.
