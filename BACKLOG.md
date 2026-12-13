# Backlog
Either of us adds items here (bugs, ideas, questions). Newest at the top of each section. Delete an item when it's done (HISTORY.md records the change).
Format: `- [ ] (XYYMMDD) short description; where/how to reproduce`, X = who (C Claude, R Ricky), e.g. `(C261206)`.

## Unsorted Improvements
- [ ] (R261210) Planned Pay Date for bills: enter a date to pay a bill early or late, which affects when the app asks for a payment the relevant month but doesn't affect the default schedule.
- [ ] (R261210) Sub-orders for tasks, adding a second ordering category (e.g. Date and custom)

## Bugs
_none logged yet_

## Ideas
- [ ] (R261129) Vacation Packing Checklist, with standard sets (that can be set and edited by the user, and titled; e.g. "Camping", "Europe") and trip-specific custom items that can be added a la carte. And it can have separate sections for each piece of luggage.

## Built on Nightly-backlog (not yet published)
- [x] (C261212) backlog: Skip to dos (Skip button in the edit sheet, Skipped section in Logs, not counted as done); tests/todos.js
- [x] (C261212) backlog: Efficiency: tests/helpers.js open() seeds the UI state, saved() waits for the app's save; tests/todos.js

## Nightly Sweep Questions
- [ ] (C261212) perf-etc: Efficiency: keep the big-state measuring and before/after screen comparison scripts (now in sweep-reports/2026-12-12-perf-etc/) as tools/perf.js, with a clock frozen for both Date.now and new Date(), so each night reuses them instead of rebuilding them and the comparison doesn't need re-runs; Q: make it?; Rec: yes (85%); SWEEP-PERF-ETC.md, The work: slices 1 to 4
  - A (Ricky, 2026-12-12): yes
- [ ] (C261212) backlog: Efficiency: list in ARCHITECTURE.md (Data) the places that count done to dos (Logs, patRecs, trackSub, taskCore, supertask progress), so a to do change needn't grep app.js for every .done; Q: make it?; Rec: yes (60%); ARCHITECTURE.md, Data; asked 2026-12-12
  - A (Ricky, 2026-12-12): yes

- [ ] (C261212) perf-etc: To do > Logs draws all 26k rows of a year's logs though only the newest group starts open; drawing a closed group's rows when it opens would cut its redraw from about 276 to about 60 ms; Q: make it?; Rec: yes (70%); app.js viewLogs and details()
  - A (Ricky, 2026-12-12): yes
- [ ] (C261212) perf-etc: Efficiency: say in the sweep file how to time a redraw (click the view's own button inside page.evaluate, since render() is private and Playwright's click is blocked by the ask modal); Q: make it?; Rec: yes (80%); SWEEP-PERF-ETC.md, The work: slices 1 to 4
  - A (Ricky, 2026-12-12): yes
- [ ] (C261212) docs: [fact] HANDOFF.md still says version 7: Gotchas "Version is 7; the next release makes it 8." -> "Version is 8 (cache `lifebrained-v10`); the next whole release makes it 9."; Done, add "2026-12-12: 7.2 published (`Nightly-backlog` and `Nightly-perf-etc` merged), then 8 (the service worker revalidates with the server so Safari shows new deploys)."; update "Last updated"; Q: make it?; Rec: yes (90%); HANDOFF.md, Gotchas and Done
## Watch (untested)
_none_
