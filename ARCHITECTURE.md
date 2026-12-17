# Architecture (stable facts; update when they change)

**What:** Lifebrained, a personal to-dos + money + calendar app. Static installable PWA, no build step, no framework. Phone-first (iPhone home screen).

## Files
- `index.html`: shell; loads `vendor/supabase.js`, `config.js`, `app.js`; registers `sw.js`.
- `app.js`: all logic, plain JS (~2,400 lines). Sections are marked `/* ---------- name ---------- */`; search for those markers instead of reading the file whole. Order: helpers, state (`normalize()`), account & sync (Supabase), categories/projects/accounts, money & bills, expected income, overdue questions, schedule, to dos (supertasks), timers, filters, view pieces, Today, To do, Money, Calendar, render, Pattern View, drag-reorder, sheet (all forms), Pattern View data, toast/undo, events, boot.
- `style.css`: theme colors as CSS variables, light and dark. Inter and Space Grotesk are self-hosted in `fonts/` (OFL licences beside them).
- `sw.js`: service worker for the app's own files (network first; fonts cache first, so a changed font needs a new file name); `CACHE` name changes each version.
- `config.js`: `window.LB_CONFIG` with Supabase URL and publishable key.
- `supabase-setup.sql`: tables, row-level security, grants (safe to re-run).
- `vendor/supabase.js`: supabase-js 2.45.4 browser build (MIT, see `vendor/supabase-LICENSE.txt`). `vendor/591.supabase.js` is a lazy chunk that `supabase.js` loads by name (a `ws` stub for runtimes without WebSocket); keep it next to `supabase.js`.
- `lb-icon-*`: pink "LB" on deep teal. Names changed in 0.3 so iPhone picks up the icon on re-add.

## Data
- All data is one JSON `state` object in localStorage key `life-app-state-v1`. Never rename it. `normalize()` upgrades older data; upgrades must be additive.
- Packing (To do > Packing): `packSets` `[{id,title,items:[{id,name,bag}]}]` are reusable lists; `trips` `[{id,title,items:[…,done]}]` hold their own copies, so editing a set never changes a trip. A new saved list goes in `empty()`, `ARR`, `meaningful()` and the `clearExamples` action.
- To do sorting is per device (`lifebrained-ui`: `sort`, `sort2` = Then by). `sort2` orders ties on `sort`; `manual` there gives drag handles, and a drag moves a to do only among those with the same day (Due date) or length (Duration), or within its group (Category, Project).
- A skipped to do is `done` with `skipped: true` (Skip in its edit sheet): no time logged, a repeating one spawns its next as usual, Logs lists it under Skipped, and Completed, Pattern View and the done counts leave it out.
- Where done to dos are counted (check these when a to do's finished state changes): `viewLogs` (Completed and Skipped lists), `patRecs` (Pattern View's "To dos done"), `trackSub` (category/project done counts), `taskCore` (a row's "Done"/"Skipped" line and a supertask's "n of m done"), `completeOne`/`reopenTask` (a supertask finishes when all its subtasks are done), and the open-only filters on `KIDS` (`topDue`, `baseEst`, `taskEstMin`).
- A bill's optional `payOn` `{ym, date}` (Pay on, in its sheet) moves one unpaid occurrence (key `ym`) to `date`: `withPayOn` applies it in `overdueBills` (the ask) and `billOccTo` (Plans) only; the schedule, Bills lists and calendar keep the due date; `payBill` clears it.
- Logs groups that start closed draw their rows only when opened: `details()` takes the body as a function and keeps it in `LAZY` until the toggle listener fills it.
- Other keys: `life-app-tab`, `lifebrained-ui`, `lifebrained-sync` (sync meta), `lifebrained-supabase` (URL/key entered in-app), `lifebrained-auth` (Supabase session), `lifebrained-kept-copy` (the device copy kept before another account’s data replaces it), `lifebrained-unreadable-copy` (a saved state that could not be read, kept as it was).
- Saved data belongs to the site's address, so keep serving it at https://lifebrained.theunassumingtavern.dev.

## Backend (Supabase)
- Email + password accounts; each person sees only their own rows (row-level security).
- `lifebrained_state`: one row per user (`data` jsonb, `rev`). Saves are `update ... where rev = <known rev>`, so a stale device is detected; the user then chooses which version to keep and the loser goes to `lifebrained_backups`.
- `lifebrained_backups`: daily automatic copies, last 40 kept, restorable in Settings.
- Project: the Tavern project (BSH-Companion's Supabase project, `config.js`) since v7; the old Lifebrained-only project is kept untouched as the rollback until Ricky retires it. Tavern account (Task: Tavern server, A4): sign-up asks display name and username (BSH's rules, sent as user metadata `name`/`username`; `username_available` checked when the project has it), password 8+. If a sign-in brings a different account while the device had unsynced changes (`SY.meta.unsynced`), the device copy goes to Cloud backups and to localStorage `lifebrained-kept-copy` before the account's copy replaces it.
- Local save first, sync in the background; offline changes sync later.
- Only the publishable key belongs in the repo.

## Deploy
The home server hosts it (Tavern-Manager's `SERVER.md`): the repo is `/srv/git/lifebrained.git` (`origin`), Caddy serves `main` from `/srv/www/lifebrained`, and the Cloudflare Tunnel `tavern` puts it online at https://lifebrained.theunassumingtavern.dev; a push of `main` to the server goes live. Netlify is no longer used. The server's release hook (`/srv/git/hooks/release`) also makes a `vN` release (N = `APP_VERSION`) with the app zip and `supabase-setup.sql` (an archive copy, in `/srv/releases/lifebrained/vN/`) on every push to `main` that changes the app; docs, tests and tools pushes make none. Branches: `next` (all agent work), `main` (published versions), `Nightly-<tag>` (`Nightly-backlog`, `Nightly-tests`, `Nightly-perf-etc`): one long-lived branch per nightly sweep, created from `main` on its first night; every night adds to it and first takes in `main` and the other `Nightly-*` branches, never `next`; interactive sessions take in all of them (CLAUDE.md, Shipping). Release steps are in CLAUDE.md.
- Nightly merges to `main`: when Ricky merges one or more `Nightly-*` branches to `main` and the merge makes a release, add a decimal to `APP_VERSION` if it has none (7 -> 7.1), otherwise raise it (7.1 -> 7.2), and raise `CACHE` to its next whole number, once for every branch merged in that sitting. A merge of only tests, sweep reports or docs gets no bump. Merge with `git merge --no-ff` (HISTORY.md's union driver, `.gitattributes`), delete the BACKLOG.md entries the sweep parked under "Built on Nightly-backlog", then merge `main` into `next`. The sweeps never bump anything themselves.
- Find nightly branches with `git ls-remote origin 'refs/heads/Nightly-*'`. What one holds that `next` doesn't: SWEEPS.md, Merging.

## Run and test
Tests live in `tests/` (`tests/README.md`: how to run, the areas, the files), plain node scripts with Playwright at 390px, light and dark. After a change, run the quick targeted check in CLAUDE.md and the area's test file. Sync is tested only against a mock Supabase server.
- Repeating to dos are stored once (the current one); the calendar works out the days they come back on (`repeatOccs()`, `repeatsOn()`) and shows them as "Repeats" rows, dots and block-schedule blocks on future days, never saved.

## Docs
- `README.md`: what it is, deploy, Supabase setup, updating, files.
- `CLAUDE.md`: working rules for sessions (Ricky approves edits).
- `ARCHITECTURE.md`: this file.
- `HANDOFF.md`: current state; overwritten each time.
- `BACKLOG.md`: open bugs and ideas.
- `HISTORY.md`: append-only record of every change since 2026-11-20; not read unless Ricky asks.
- `SWEEPS.md`: shared rules for the nightly sweeps (and the nightly run's prompt); `SWEEP-<TAG>.md`: one per sweep (`SWEEP-BACKLOG.md`, the backlog; `SWEEP-TESTS.md`, the test suite, run when a backlog night has nothing to build; `SWEEP-PERF-ETC.md`, performance and the files no other sweep reads). Their reports and state files: `sweep-reports/` (on the sweep's branch).
