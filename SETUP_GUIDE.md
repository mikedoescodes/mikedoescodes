# Setting up mikedoescodes

A comprehensive walkthrough to get the cross-repo conventions system running from scratch.
Assumes macOS/Linux shell, git, and Node installed.

## 0. Folder layout you're building toward

```
~/code/                      (or wherever you keep projects — pick one parent folder)
  mikedoescodes/              ← the conventions repo (this guide sets it up)
  second-run/                 ← existing project, already cloned here
  where-and-when/             ← future project, same pattern
```

Everything below assumes `mikedoescodes` and every project repo are siblings under the same
parent folder. If they're not, the `../mikedoescodes` relative paths used throughout won't
resolve, and the hook/sync script will just silently skip (safe, but nothing will sync).

## 1. Create the mikedoescodes repo

```bash
cd ~/code                     # your chosen parent folder
mkdir mikedoescodes
cd mikedoescodes
git init
```

## 2. Add the files

Create these five files with the content from what we've built so far:

```
mikedoescodes/
  README.md
  CONVENTIONS.md
  PENDING_REVIEW.md
  projects.json
  scripts/sync.js
  .githooks/pre-push
```

Make the hook executable (git doesn't preserve this automatically on every OS/transfer):

```bash
chmod +x .githooks/pre-push
```

## 3. Fill in projects.json

Edit `projects.json` to list your actual repos, as paths relative to `mikedoescodes/`:

```json
[
  { "name": "second-run", "path": "../second-run" }
]
```

Add a new entry here every time you start a new project.

## 4. Commit and push mikedoescodes itself

```bash
git add .
git commit -m "Initial mikedoescodes setup"
```

If you want it backed up / accessible from other machines, create an empty repo on
GitHub/GitLab called `mikedoescodes` and push:

```bash
git remote add origin git@github.com:<you>/mikedoescodes.git
git push -u origin main
```

## 5. Make sure your project repo is checked out alongside it

```bash
cd ~/code
ls
# should show: mikedoescodes/  second-run/
```

If second-run lives somewhere else, move it (or re-clone it) so it sits next to
`mikedoescodes` under the same parent folder.

## 6. Run the sync script

```bash
cd ~/code/mikedoescodes
node scripts/sync.js
```

This does three things to every repo listed in `projects.json`:
- writes/updates the marked conventions block at the top of that repo's `AGENTS.md`
  (creating the file if it doesn't exist)
- copies `.githooks/pre-push` into that repo's `.githooks/` folder
- runs `git config core.hooksPath .githooks` inside that repo, so the hook is live

You should see output like:
```
Synced: second-run -> ../second-run/AGENTS.md
  hook installed: second-run/.githooks/pre-push
```

## 7. Verify it worked

```bash
cd ../second-run
cat AGENTS.md          # should show the SHARED CONVENTIONS block at the top
git config core.hooksPath   # should print: .githooks
ls .githooks/                # should show: pre-push
```

Commit this in second-run too — the synced AGENTS.md and the new `.githooks/` folder are now
part of that repo's normal history:

```bash
git add AGENTS.md .githooks
git commit -m "Sync shared conventions and install pre-push hook"
git push
```

## 8. Test the automatic detection

Add a throwaway dependency and push, to confirm the hook actually fires:

```bash
cd ~/code/second-run
npm install left-pad     # or pnpm add, whatever this repo uses
git add package.json pnpm-lock.yaml
git commit -m "test hook"
git push
cat ../mikedoescodes/PENDING_REVIEW.md   # should now have a new entry
```

If it worked, remove the throwaway dependency and push again — the hook doesn't detect
removals, so just clean it up manually and delete the test entry from PENDING_REVIEW.md.

## 9. Ongoing usage — you don't do anything differently day to day

- Work normally in any project repo. Pushing automatically logs anything conventions-relevant
  to `mikedoescodes/PENDING_REVIEW.md`.
- The next time you start *any* session in *any* repo, the synced AGENTS.md instructs the
  agent to check that file, quietly promote unambiguous items into CONVENTIONS.md, and only
  interrupt you for genuinely ambiguous ones.
- When CONVENTIONS.md changes (whether you or an agent edited it), re-run
  `node ../mikedoescodes/scripts/sync.js` from inside `mikedoescodes/` to push the update back
  out to every repo, then commit/push `mikedoescodes` and any repo whose AGENTS.md changed.

## 10. Adding a new project later

```bash
cd ~/code
git clone <new-project-repo>       # cloned as a sibling, per the layout in step 0
cd mikedoescodes
# add it to projects.json
node scripts/sync.js
cd ../<new-project>
git add AGENTS.md .githooks && git commit -m "Sync shared conventions" && git push
```

That's the whole loop — from here, it stays passive until there's something worth reviewing.
