# Nightly sweep: performance & etc.

Tag `perf-etc`, branch `Nightly-perf-etc`, 5 slices, one a night (modeled on Poly Runner's performance sweep). Slices 1 to 4 measure the app for wasted work and make it lighter only where the output is provably the same; slice 5 ("etc.") reads the files no other sweep reads. Every slice is read for economy as much as for speed. The shared rules are in `SWEEPS.md`: read it first, then this file. Together with CLAUDE.md they are the whole job.

Never change features, money rules (what counts as paid or received), saved data's shape (`life-app-state-v1`, `normalize()` stays additive), looks or design: anything like that goes to Ricky (SWEEPS.md, For Ricky).

## State
`sweep-reports/STATE-perf-etc.md` holds `Next slice: 1` (the starting value) and "Tests added by nights". Close the night by moving it on by one; after 5 comes 1.

## Slices
Count lines tonight (`wc -l`); a slice by line range starts and ends on whole functions.
- 1 to 3. `app.js`, in three equal line ranges.
- 4. `style.css` and `index.html`.
- 5. etc.: `sw.js`, `manifest.webmanifest` and the icons, `supabase-setup.sql` (read: indexes, row rules, the `rev` check), `config.js` (read only), `vendor/` (read only: note versions; `591.supabase.js` is a lazy chunk, keep it), `.github/workflows/` (until B5 retires them: read only).

## The work: slices 1 to 4 (performance)
In headless Chromium at 390px, with a big saved state put in localStorage first (a year of to dos with repeats, many bills, accounts and money entries, long logs: built by the test, never real data), measure: boot time and `normalize()`'s share of it, time to draw each tab the slice touches, DOM nodes made per redraw (whole lists redrawn for one change), localStorage writes and sync pushes per action (against a mock Supabase only), timers, repeated JSON parsing or copying, and anything that scales badly with more data. For CSS: rules nothing uses, layout work on scroll.

Use `tools/perf.js` (its head says how): `measure <app>` gives boot time, nodes and the top functions per tab and one action's writes; `tasks <app>` times the To do tab's sheets, save, tick, delete and undo; `same <new> <old>` checks screens, saved data and errors are the same, with the clock frozen so one run settles it (narrow it with `TB=` and `SC=`). Build on it rather than writing new scripts, and keep anything new and reusable in it.

To time a redraw: `render()` is private, so click the view's own button inside `page.evaluate` (`document.querySelector('#view [data-act="…"]').click()` between two `performance.now()` calls), not with Playwright's click, which the ask modal can block. A to do's tick finishes 1 s later and saves 350 ms after that: wait about 1.7 s before counting writes.

Make a change only if (a) it saves a measurable amount, (b) the output is provably the same (the same screens in light and dark, the same saved data before and after, plus the related tests, named in `Tests:`) and (c) it is small and local. Record before and after numbers in the report. A bigger idea (a restructure, or anything a user would notice) goes to "For Ricky" with the estimated gain and the risk, never into the code. Never trade away behaviour, accuracy or looks for speed.

**A slice with no hot path**: measure its one-time cost instead (load, parse time, memory it holds on to). If there is nothing worth measuring, say "nothing to measure" in the report and the message, and go on to economy.

## The work: slice 5 (etc.)
- `sw.js`: every file it caches exists, and every file the app loads is cached (or knowingly not); `CACHE` follows CLAUDE.md's naming; an update still reaches a device (network first). The manifest's icons exist at the sizes it says.
- `supabase-setup.sql`: run `sudo sh tests/sql.sh` (the test sweep's sql area; if it doesn't exist yet, load the file twice the way that area says, and suggest the test in the report). It must load cleanly both times. `EXPLAIN` the save (`update ... where rev = ...`) and backup queries on a filled table. Never change the SQL here: findings go to Ricky (a change means he re-runs it).
- Edges: the app opened with an empty, broken or very old saved state; offline start.

## Economy (every slice)
Look for wasted work (a step done twice, a value worked out on every draw that never changes), a function, rule or file nothing uses (grep the code, the guide and the docs), code or wording that would say the same more simply, and two docs (or a doc and a comment) that point back and forth for the same thing. Fix only what is small, local and provably the same output, with the tests above. Removing a file, and any doc change on `main`, goes to Ricky with a Rec (which to delete, which doc should hold the fact, the simpler text).

## The message
Name the sweep "performance & etc.", say which slice, and give the before and after numbers for anything changed.
