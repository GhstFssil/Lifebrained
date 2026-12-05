# Handoff
Last updated 2026-12-02. Overwrite each time; keep under 40 lines. Change record: HISTORY.md (don't read unless asked).

## Goal
Lifebrained: one phone-first place for to dos, money and calendar, synced per person through Supabase accounts. Never assume for Ricky (bills paid / income received only when he confirms).

## Done
- Shipped 0.1 to 0.5, then versions 1 to 3 (0.4 = Supabase accounts, sync, cloud backups; 0.5 = edit events, money entries, regular events; 1 = user guide in Settings; 2 = Look ahead expected income, supertask schedule blocks; 3 = expected income in "Accounts after planned" on Plans and Overview; 4 = finished to dos keep counting for category/project, bills repeat weekly/monthly/yearly, To dos Upcoming grouped per day).
- v4 details: finished to dos keep counting for their category and project (Organize shows done count and time logged; time entries now store catId/projId/taskId, older ones matched by title). Bills repeat monthly, weekly or yearly, every N (`b.freq`, `b.every`, `b.start`; monthly keys stay 'YYYY-MM', weekly/yearly keys are the due date; `billOccs()` is the one place that lists due dates).
- 2026-12-01: backlog reviewed (nothing stale); docs cleaned up. `edit-entries` (already merged) still needs deleting on GitHub: the sandbox may not delete branches.

## In progress
- Pattern View planned, not started: Spending / Time logged / To dos done, by category or project (sub-projects roll up and can be expanded), for a week, month, 3 months or year with arrows to step through periods. Charts: breakdown bars (with change from the previous period and the budget line), trend columns (tap a bar to filter), totals strip. Plain SVG, no library. Steps: data layer (done on `next`: `patData()` in app.js returns totals, rows and trend; weeks start Sunday; week budget = monthly x 7/30.44); breakdown and totals (done on `next`: `viewPatterns()`); trend and tap-to-filter (done on `next`: `patTrend()`; focus and tapped column are not saved); To dos done and project drill-down (done on `next`; `ui.pat.parent`, not saved); then the 390px check; then a week-start setting. Ships as v5.
- Week-start setting (Ricky asked 2026-12-02): `state.settings.weekStart` (0 = Sunday, the default), in Settings. Use it in the calendar grid and its weekday header, the weekday chips (repeat days, regular events, weekly payday), and Pattern View weeks (`patRange`). Weekly bills and paydays keep their own weekday.

## Decisions
- Repo is private. Supabase "Confirm email" is off.
- Ship only when Ricky asks. Every push to `main` except a docs-only one bumps `APP_VERSION` and `CACHE`; the release workflow makes the `vN` tag (CLAUDE.md, Shipping).
- Netlify auto publishing is stopped: pushes to `main` build but go live only when Ricky presses Publish deploy. May move to a `release` production branch later.
- Pattern View is a 5th bottom tab. "Clear all" in Logs stays as is (cleared to dos drop out of the To dos done charts).
- User guide wording (`guideHTML()` in app.js) is a first draft; Ricky may send edits.

## Next steps
1. Ricky: delete the `edit-entries` branch on GitHub (Branches page).
2. Ricky: press Publish deploy on Netlify for v4, then check To dos > Upcoming (per-day groups), a weekly bill, and Organize counts.
3. Backlog has 2 open items (BACKLOG.md); work on them only when Ricky asks.

## Gotchas
- Version is 4; the next non-docs push to `main` makes it 5.
- Done counts come from to dos still in the list: "Clear finished" removes them from the count (logged time stays).
- Real Supabase sign-in, sync and backup restore verified; the two-device conflict prompt is untested.
- iPhone never updates the icon of an app already on the home screen.
- Netlify team protection once blocked the icon fetch; site is now public. Check Visitor access if assets ever 302 to a Netlify login.
- Password-reset emails open in Safari, not the home-screen app.
- `vendor/591.supabase.js` is a lazy chunk loaded by `supabase.js`, not dead code: keep it.
