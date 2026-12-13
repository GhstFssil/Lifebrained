# Lifebrained: working rules
Don't edit this file without Ricky's approval. Keep it to 25 +/- 3 rules (22 to 28).

## Session economy
- Search before reading. Never read a large file whole; read only the relevant range. Don't re-read unchanged files.
- Before a big read or wide change, say which files/sections. For multi-step work, propose a short plan and wait for go-ahead before large edits.
- Prefer small, targeted edits over rewrites.
- Filter command output: show failures and the last ~30 lines, not full logs.
- After two failed attempts at the same fix, stop, summarize what was tried, recommend reverting or starting fresh.
- Replies short: outcome first, no recaps, don't paste back code visible in the file.
- Ambiguous requirements: ask one focused question (only if the choice is costly to redo and unclear).
- Before saying you can do something (a tool, schedule, permission or environment feature), check that it actually works here; if you can't check, say so.
- When a task is done, say so and suggest continuing here or starting fresh.

## Docs
- Read HANDOFF.md first for the current state. Stable project facts live in ARCHITECTURE.md, not in conversation. Read only the section you need.
- HANDOFF.md (repo root; overwrite each time; Goal, Done, In progress, Decisions, Next steps, Gotchas; under 40 lines): update after each completed step or major decision. Don't count BACKLOG.md entries in it (they go stale). Its "Last updated" line gives the Chicago date and time; a docs-only session updates it too. If the session gets long, off-topic or cluttered, say so in one line, update HANDOFF.md first, then recommend a fresh session.
- BACKLOG.md: either of us logs bugs and ideas as `- [ ] (XYYMMDD) text`, X = who (C Claude, R Ricky), e.g. `(C261206)` (the sweeps write `(CYYMMDD) <tag>: text`). Don't act on entries unasked. A question or decision for Ricky logged there gives a recommended answer and a confidence, `Rec: <answer> (NN%)`, in the entry and in the session. Delete an entry when it's done.
- HISTORY.md: append-only record of every change since 2026-11-20. In the same commit as each change, add one line: `echo '- YYYY-MM-DD HH:MM | branch or version | what changed (and why, briefly)' >> HISTORY.md` (America/Chicago time). Never edit or delete earlier lines (correct with a new line). It is long, so don't read it unless Ricky asks. The nightly sweep adds its own line every night.

## Testing
- After a change, run only the quick targeted check (headless Chromium at 390px, light and dark for UI changes); show failures only. Ask before profiling or any broad sweep.
- Sync can only be tested against a mock Supabase server (sandbox can't reach the real one).

## Project
- Static PWA, no build step, plain JS. The home server serves `main` (Caddy behind the Cloudflare Tunnel) at https://lifebrained.theunassumingtavern.dev: a push of `main` to the server (`origin`) publishes the live site, so only docs-only pushes go there without Ricky saying so. Saved data belongs to the site's address.
- `supabase-setup.sql` is safe to re-run. When it changes, tell Ricky whether he must re-run it in the Supabase SQL editor.
- Never rename localStorage key `life-app-state-v1`. Upgrades in `normalize()` (app.js) must be additive.
- Never assume for Ricky: bills count as paid and income as received only when he confirms.
- Only the publishable Supabase key may go in `config.js`. Never the secret/service_role key.
- Nightly sweeps (SWEEPS.md): at session start, `git ls-remote origin 'refs/heads/Nightly-*'` and summarize each branch's newest unmerged report in 3 lines (SWEEPS.md, Merging). The sweeps work only on their own `Nightly-<tag>` branches, never `main` except their BACKLOG.md and appended `.md` notes there (SWEEPS.md), then merging `main` into `next`.

## Shipping
- Before starting work, fetch and merge every shared branch into your working branch: `main` and `next`, plus every `Nightly-*` branch. Nightly sweeps take `main` and the other `Nightly-*` branches, never `next` (SWEEPS.md). A docs-only push to `main` starts from `main` alone. On a conflict, stop: interactive, tell Ricky; unattended, write it in the report and leave that merge undone. Before each commit, check that no other session is working in this repo (Ricky, 2026-12-12): working-copy changes you didn't make, files you didn't touch changed in the last 30 minutes (`find . -mmin -30 -not -path './.git/*'`), new commits on your branch on `origin` since you started, or another nightly sweep running (`flock -n /srv/sweeps/.lock true` fails; the newest `.log` in `/srv/sweeps/logs` names its repo). If so: interactive, tell Ricky what you saw and wait for his go-ahead; unattended, say so in the report.
- Work on `next` (in a cloud session, the assigned branch, merged into `next`). Only docs-only pushes, the sweeps' notes (SWEEPS.md) and publishing reach `main`. Publish only when Ricky says so or uses the Docs page's Publish button (on the Tavern landing; it merges, bumps and pushes by these rules itself): merge `main` into `next`, bump the version if the push makes a release, then push `next` to `main`. The server's release hook makes the `vN` release (tag, zip, SQL, in `/srv/releases/lifebrained/`) from that push; never push tags yourself. Never give Ricky zips or artifacts unless he asks. Publishing runs no tests (Ricky, 2026-12-11): the session that changes files runs the relevant tests then; merging `next` or a nightly branch into `main` only merges, bumps and pushes.
- Docs-only pushes (only `.md` files, `.gitignore`, `.gitattributes`) go straight to `main`, then merge `main` into `next`; they never change the version unless Ricky explicitly says so.
- A push that makes a release (anything outside docs, `tests/` and `tools/`) bumps `APP_VERSION` (app.js) and `CACHE` (sw.js) with it (`lifebrained-vN` -> `lifebrained-vN+1`) to the next whole number in that same push, unless Ricky says otherwise. A push of only `tests/` or `tools/` (plus docs) goes through `next` and bumps nothing. Nightly-* merges bump one decimal instead and delete the BACKLOG.md entries parked under "Built on Nightly-backlog" (ARCHITECTURE.md, Deploy).
- When a session ends with unpublished work on `next`, also push its HANDOFF.md and BACKLOG.md changes to `main` (docs-only).

## Rules maintenance
- After each release (or on request), suggest changes in one short list: rules to add (friction seen), trim (redundant/outdated/something you'd do anyway), and wording to tighten.
