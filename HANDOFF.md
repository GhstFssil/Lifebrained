# Handoff
Last updated 2026-12-18 09:21 (version 8.7 published with the Publish button).

## Goal
Lifebrained: one phone-first place for to dos, money and calendar, synced per person through Supabase accounts. Never assume for Ricky (bills paid / income received only when he confirms).

## Done
- Shipped 0.1 to 0.5, then versions 1 to 5 (0.4 = Supabase accounts, sync, cloud backups; 0.5 = edit events, money entries, regular events; 1 = user guide in Settings; 2 = Look ahead expected income, supertask schedule blocks; 3 = expected income in "Accounts after planned" on Plans and Overview; 4 = finished to dos keep counting for category/project, bills repeat weekly/monthly/yearly, To dos Upcoming grouped per day; 5 = Pattern View tab (`viewPatterns`, `patTrend`, `patData`) and week-start setting (`state.settings.weekStart`, `wk0()`/`wkOrder()`/`wkLead()`; weekly bills and paydays keep their own weekday); 6 = release notes wording only (zip is an archive copy), no app change; 7 = Tavern account: `config.js` points at the Tavern project (BSH's), sign-up asks display name and username, unsynced device data backed up before another account's copy replaces it). 2026-12-14 (Ricky): every sweep but the backlog tags its BACKLOG.md entries and completes its own and assigned ones first (SWEEPS.md, Your own entries first). 2026-12-16 (Ricky): when the backlog sweep has no unassigned or own entry to build, it takes the other sweeps' tasks before turning to tests (SWEEP-BACKLOG.md). Latest publish (Publish button): 2026-12-18 09:11, version 8.7 (next, Nightly-backlog, Nightly-perf-etc; cache lifebrained-v15).
- v4 details: finished to dos keep counting for their category and project (Organize shows done count and time logged; time entries now store catId/projId/taskId, older ones matched by title). Bills repeat monthly, weekly or yearly, every N (`b.freq`, `b.every`, `b.start`; monthly keys stay 'YYYY-MM', weekly/yearly keys are the due date; `billOccs()` is the one place that lists due dates).
- 2026-12-04: docs consistency pass across the four repos: Netlify removed (site at https://lifebrained.theunassumingtavern.dev), shared Shipping rules in CLAUDE.md (Ricky approved).
- 2026-12-01: backlog reviewed (nothing stale); docs cleaned up. The merged `edit-entries` branch is deleted.
- 2026-12-06: BACKLOG entries use the `(XYYMMDD)` code (CLAUDE.md, Ricky approved).
- 2026-12-07: CLAUDE.md docs rules (Ricky, docs benchmark): the two task bullets merged into one; HANDOFF no longer counts BACKLOG entries; "Last updated" gives the Chicago date and time; rule limit 25 +/- 3 (22 to 28).
- 2026-12-12: 7.2 published (`Nightly-backlog` and `Nightly-perf-etc` merged), then 8 (the service worker revalidates with the server so Safari shows new deploys), then 8.2; 2026-12-13: 8.4 (nightly merges); 2026-12-15 11:37: 8.5 published with the Publish button (`next`, `Nightly-backlog`, `Nightly-perf-etc`); 8.7 on 2026-12-18.
## In progress
- Nothing running. Tavern server Part A done 2026-12-08 (Ricky: data check good). Old Lifebrained project (`dngwnqnrqbhmwqwdvrkk`) stays as the rollback until Ricky retires it. Part B (home server) is tracked in Tavern-Manager.

## Decisions
- Repo is private. Supabase "Confirm email" is off.
- Ship only when Ricky asks. Every push to `main` that makes a release bumps `APP_VERSION` and `CACHE`; the server's release hook makes the `vN` tag (CLAUDE.md, Shipping).
- Hosted on the home server from `main` (Caddy behind the Cloudflare Tunnel); Netlify is no longer used. A push of `main` to the server goes live.
- Pattern View is a 5th bottom tab. "Clear all" in Logs stays as is (cleared to dos drop out of the To dos done charts).
- User guide wording (`guideHTML()` in app.js) is a first draft; Ricky may send edits.
- 2026-12-11 (Ricky): nightly backlog sweep (SWEEPS.md, SWEEP-BACKLOG.md) on `Nightly-backlog`, after BSH's in the home server's nightly run: up to two BACKLOG items a night; with nothing left to build the night becomes a test sweep (SWEEP-TESTS.md, `Nightly-tests`). Questions for Ricky carry `Rec: <answer> (NN%)`; after two asks a Rec of 80%+ is taken as the answer. CLAUDE.md Shipping extended for `Nightly-*` like BSH's. A nightly performance & etc. sweep (`SWEEP-PERF-ETC.md`, `Nightly-perf-etc`) measures the code and reads the files no other sweep reads; test sweeps read for economy (combine tests, stale files, simpler wording). Ricky (2026-12-11): every sweep reports its run time and a 1-100 efficiency score and proposes one or two efficiency changes as BACKLOG questions; sweeps ask nothing in the session: questions go to BACKLOG.md "## Nightly Sweep Questions", answered on the Tavern landing's Nightly Sweep Questions page (SWEEPS.md, Time and efficiency; Answers from Ricky). Ricky (2026-12-11): branch sweeps' HISTORY.md lines give their minutes and efficiency too; the docs benchmark scores every sweep's efficiency (minutes, own score, what it did) in DOCS-SCORECARD.md, Sweep efficiency, with each sweep's average and trend.
- 2026-12-08 (Ricky): PROJECT-TASKS.md and the task lock removed in all four repos: scheduled sessions can't get the repos attached, so chained phase sessions don't work. Multi-session work is planned in BACKLOG.md and run in sessions Ricky starts.

## Next steps
1. Rollback if needed: put the old project's URL and key back in `config.js` and publish.
2. Ricky, when he chooses: retire the old project.

## Gotchas
- Version is 8.7 (cache `lifebrained-v15`); the next whole release makes it 9.
- Supabase project is shared with BSH: its Authentication > URL Configuration must list https://lifebrained.theunassumingtavern.dev under Redirect URLs, or password-reset emails land on BSH's site.
- Done counts come from to dos still in the list: "Clear finished" removes them from the count (logged time stays).
- Real Supabase sign-in, sync and backup restore verified; the two-device conflict prompt is untested.
- iPhone never updates the icon of an app already on the home screen.
- Data saved on a device only (no account) stays with the old Netlify address; export a Backup file there and restore it on https://lifebrained.theunassumingtavern.dev.
- Password-reset emails open in Safari, not the home-screen app.
- `vendor/591.supabase.js` is a lazy chunk loaded by `supabase.js`, not dead code: keep it.
