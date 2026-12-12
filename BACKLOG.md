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
- [x] (C261212) backlog: repeating to dos show on every day they come back in the calendar (R261206); tests/calendar.js
- [x] (C261212) backlog: negative account balances can be typed on iPhone (R261210); tests/money.js

## Nightly Sweep Questions
- [ ] (C261212) backlog: Skip to dos (R261206: skip without deleting or completing, still logged as skipped, not in Completed); Q: put a Skip button in the to do's edit sheet beside Delete, a skipped repeating one moves to its next date and a skipped one-off leaves the list, skipped ones listed in their own "Skipped" section under Completed in Logs and not counted as done anywhere (times, Pattern View)?; Rec: yes (70%); app.js completeOne(), viewLogs(), sheet 'task'; asked 2026-12-12
  - A (Ricky, 2026-12-12): yes
- [ ] (C261212) backlog: Efficiency: tests/helpers.js open() also seeds the UI state (lifebrained-ui, e.g. the Money sub-tab) and a saved(page, check) helper waits for the app's save; Q: make it?; Rec: yes (70%); tests/helpers.js; asked 2026-12-12
  - A (Ricky, 2026-12-12): yes
- [ ] (C261212) perf-etc: Efficiency: keep the big-state measuring and before/after screen comparison scripts (now in sweep-reports/2026-12-12-perf-etc/) as tools/perf.js, with a clock frozen for both Date.now and new Date(), so each night reuses them instead of rebuilding them and the comparison doesn't need re-runs; Q: make it?; Rec: yes (85%); SWEEP-PERF-ETC.md, The work: slices 1 to 4
  - A (Ricky, 2026-12-12): yes

## Watch (untested)
_none_
