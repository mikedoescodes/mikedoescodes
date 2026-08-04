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

## How review actually happens (no dedicated "standards session" needed)
The triage instruction lives inside CONVENTIONS.md itself, so it's synced into every project's
AGENTS.md automatically. That means it's live at the start of *any* normal work session, in
any repo — an agent checks PENDING_REVIEW.md, quietly promotes the obvious stuff, and only
flags you for the genuinely ambiguous cases. You never have to set aside time for this on
purpose; it rides along with whatever you were already doing.

## Why this shape
- **Not tool-specific**: AGENTS.md is a convention read by multiple coding agents, not one
  vendor's config file.
- **Not machine-specific**: it's a normal git repo — clone it anywhere, sync works the same.
- **No silent drift**: the marked block makes it obvious what's shared vs. repo-specific, and
  re-running sync.js after a CONVENTIONS.md change keeps every repo current in one command.

## Automatic detection on push (one-time setup per project)
Each project repo should point git at the versioned hooks folder so detection runs on every
push, on any machine, regardless of which coding tool you're using:

```
git config core.hooksPath .githooks
```

Copy `.githooks/pre-push` from this repo into each project (or have `scripts/sync.js` do it —
see below). It never edits CONVENTIONS.md or blocks a push; it only appends candidates to
`PENDING_REVIEW.md` here when it notices a new dependency or a change to a shared component.
Promoting a candidate into an actual convention is still a deliberate, quick step — that's
intentional, so the source of truth doesn't fill with noise from one-off or experimental
changes.

## Later, optional
Wire `scripts/sync.js` into a GitHub Action in this repo that runs on push and opens a PR
against each downstream repo automatically — worth doing once conventions are changing often
enough that remembering to run it manually becomes a real chore, not before.
