# History
Append-only record of every change to this repo since 2026-11-20. Never edit or delete a line; correct a mistake with a new line. Sessions don't read this file unless Ricky asks. Times are America/Chicago.
Format: `- YYYY-MM-DD HH:MM | branch or version | what changed (and why, briefly)`
Add a line with `echo '- ...' >> HISTORY.md`.

- 2026-11-20 17:08 | main | Added HISTORY.md (append-only change record) and .gitattributes (union merge so parallel branches keep every line)
- 2026-11-20 17:08 | main | CLAUDE.md reorganised into the common sections (Session economy, Docs, Testing, Project, Shipping, Rules maintenance); added HISTORY and overwrite-only HANDOFF rules; removed the reference to nightly agents; Netlify wording now matches HANDOFF (auto publishing is off)
- 2026-11-20 17:08 | main | HANDOFF.md is overwrite-only with a Last updated line; BACKLOG.md drops its Done section (finished items are deleted and logged here)
- 2026-11-20 17:08 | main | ARCHITECTURE.md: Sync section renamed Backend (Supabase), added Run and test and Docs sections; README.md: unified Supabase setup, Updating and Files wording (same layout as BSH-Companion)
- 2026-11-20 17:46 | main | README: removed the version and cache values (they live in app.js and sw.js); CLAUDE.md and HANDOFF no longer point at README version lines
- 2026-11-20 17:59 | main | Version rules: by default every push to main that isn't docs-only bumps APP_VERSION and CACHE to the next version (0.5 -> 0.6), docs-only pushes never change the version unless Ricky says so (CLAUDE.md, README, HANDOFF); the old 'bump the working copy to the next version after release' step is gone
- 2026-11-20 18:02 | main | Version rule: Lifebrained now uses whole numbers, starting at 1 on the next non-docs push to main (0.5 -> 1, cache lifebrained-v0.5 -> lifebrained-v1); tags are vN (CLAUDE.md, HANDOFF)
- 2026-11-20 20:41 | main | v1: collapsible User guide in Settings (guideHTML in app.js, styles in style.css); APP_VERSION 0.5 -> 1, CACHE lifebrained-v1
- 2026-11-20 21:39 | main | Docs: shipping means pushing to main as the next version; never give zips or artifacts unless asked
- 2026-11-20 21:48 | main | Added .github/workflows/release.yml: every non-docs push to main publishes a vN GitHub release (app zip plus SQL script); docs updated
- 2026-11-20 22:06 | main | Docs: all work goes on next; publish merges main into next, bumps the version if not docs-only, then pushes next to main
- 2026-11-23 17:26 | main (docs only) | BACKLOG: idea to show expected income in the Look ahead window
- 2026-11-23 17:37 | next | Plans Look ahead: separate "Expected income in window" line (planWindow incN/incTotal), not in planned total
- 2026-11-23 17:37 | next | Schedule: back-to-back subtasks of a supertask merge into one block, subtasks listed when selected (mergeSupers, .subs CSS)
- 2026-11-23 17:37 | next | BACKLOG cleared (two ideas done, two watch items removed at Ricky's request); HANDOFF updated
- 2026-11-23 17:39 | v2 | Published: APP_VERSION 2, CACHE lifebrained-v2; next pushed to main
- 2026-11-25 14:17 | next | Plans: "Accounts after planned" now adds expected income in the window (balance − bills − purchases + expected income)
- 2026-11-25 14:22 | next | Overview: "Accounts after planned" adds expected income in the window, with an "Expected income in window" line above it (matches Plans)
- 2026-11-25 18:34 | v3 | Published version 3: expected income in window added to "Accounts after planned" on Plans and Overview
- 2026-12-01 20:51 | main (docs) | HANDOFF.md refreshed; BACKLOG.md entries tagged with who/date plus a note on completed to-do tracking; deleted merged edit-entries branch
- 2026-12-01 20:52 | main (docs) | correction: edit-entries branch was NOT deleted (sandbox may not delete branches); left for Ricky
- 2026-12-01 21:00 | next | finished to dos keep category/project tracking (Organize: done count, time logged; time entries store catId/projId/taskId, older matched by title); bills repeat monthly, weekly or yearly every N; bill sheet title 'New bill'
- 2026-12-02 09:15 | next | To dos Upcoming section split into one group per day (date heading and count)
- 2026-12-02 09:15 | v4 | Version 4: bumped APP_VERSION and CACHE; publishes finished to dos tracking, weekly/monthly/yearly bills, Upcoming by day
- 2026-12-02 09:17 | main | CLAUDE.md: new rule, unpublished work on next also pushes its HANDOFF/BACKLOG changes to main
- 2026-12-02 11:44 | main | HANDOFF: Pattern View plan and decisions (5th tab; Clear all unchanged)
- 2026-12-02 11:47 | next | Pattern View step 1: data layer (patRange, patRecs, patKey, patData) in app.js; no UI yet
- 2026-12-02 11:51 | next | Pattern View step 2: Patterns tab (5th), measure/period/group controls, prev/next period, totals tiles, breakdown bars with budget marker
- 2026-12-03 09:20 | next | Pattern View step 3: Over time column chart (tap a column for its amount), tap a breakdown row to show only it in the chart
- 2026-12-04 19:16 | next | Pattern View step 4: open a project's sub-projects (› button, path above the tiles scopes the whole view); To dos done and Time checked
- 2026-12-04 19:18 | next | Week-start setting (Settings > Calendar) used by the calendar grid, weekday pickers and Pattern View weeks; user guide covers Patterns and week start; Pattern View backlog entry removed
- 2026-12-04 19:18 | main | Docs: HANDOFF/BACKLOG synced from next (Pattern View and week start waiting for v5)
- 2026-12-04 19:33 | v5 | Version 5: bumped APP_VERSION and CACHE; publishes Pattern View and the week-start setting
- 2026-12-04 19:56 | main (docs) | Docs consistency pass (Ricky approved): CLAUDE.md Shipping aligned across repos (release-only bumps, one docs-only list, no tags, end-of-session docs push, cloud-session branches, HISTORY format, read HANDOFF first); stale/Netlify wording fixed in README/ARCHITECTURE/HANDOFF
- 2026-12-04 19:57 | next | release.yml: header and release note say GitHub Pages (archive copy), not Netlify; ships with the next version
- 2026-12-04 20:26 | main (docs) | HANDOFF: last two lines with the old bump wording now say release-only (missed in the consistency pass)
- 2026-12-04 21:09 | main (docs) | Shared-branch rule (Ricky): every session first merges main and next (Poly: and every Nightly-*) into its working branch; sweeps take main and each other, never next; docs-only pushes start from main
- 2026-12-04 21:20 | v6 | Version 6: bumped APP_VERSION and CACHE; publishes the release.yml GitHub Pages wording (no app change)
- 2026-12-06 18:47 | main (docs) | catch-up: Ricky's GitHub-web BACKLOG.md edits of 2026-11-29 10:13 and 10:15, 2026-12-01 17:12 and 18:37, 2026-12-02 09:11 had no line (docs benchmark item 9)
- 2026-12-06 18:47 | main (docs) | Docs benchmark answers (Ricky): BACKLOG entries use the (XYYMMDD) who-and-date code (CLAUDE.md rule, all entries converted); HANDOFF drops the done edit-entries step; ARCHITECTURE app.js ~2,400 lines
- 2026-12-06 20:47 | main (docs) | Added PROJECT-TASKS.md (multi-session tasks: plan in BACKLOG.md, review, chained scheduled phase sessions) and the HANDOFF task lock; CLAUDE.md points to it
- 2026-12-07 09:13 | main (docs) | catch-up: Ricky's GitHub-web BACKLOG.md edit of 2026-12-06 21:32 had no line (docs benchmark item 4)
- 2026-12-07 09:13 | main (docs) | Docs benchmark answers (Ricky): HANDOFF no longer counts BACKLOG entries (CLAUDE.md rule, next step 2 reworded); the two PROJECT-TASKS bullets merged into one
- 2026-12-07 09:18 | main (docs) | CLAUDE.md HANDOFF rule: "Last updated" in Chicago date and time, docs-only sessions update it too (Ricky, docs benchmark)
- 2026-12-07 10:23 | main (docs) | CLAUDE.md rule limit: 25 +/- 3 rules (22 to 28) instead of "under ~25" (Ricky)
