# Backlog
Either of us adds items here (bugs, ideas, questions). Newest at the top of each section. Delete an item when it's done (HISTORY.md records the change).
Format: `- [ ] (XYYMMDD) short description; where/how to reproduce`, X = who (C Claude, R Ricky), e.g. `(C261206)`.

## Unsorted Improvements
_none_

## Bugs
_none logged yet_

## Ideas
_none_

## Planned
- [ ] (C261216) perf-etc: add a button on the unreadable-saved-data notice to download the kept copy; app.js setAside, render banner (on Nightly-perf-etc); answered 2026-12-16
- [ ] (C261216) perf-etc: Efficiency: move the stand-in account server (MOCK) of the start test into the shared test helpers, so later sync tests don't rewrite it; tests/starts.js MOCK, tests/helpers.js; answered 2026-12-16
- [ ] (C261214) perf-etc: Efficiency: keep the app starts with empty, damaged and very old saved data as a test; tests/, slice 5 edge starts; answered 2026-12-15

## Built on Nightly-backlog (not yet published)
- [x] (C261214) perf-etc: Efficiency: write tests/sql.sh so the database check is one command; tests/sql.sh (written, not yet run)
- [x] (C261216) tests: Efficiency: the test helper that waits for a save treats a check that errors as not saved yet; tests/helpers.js saved

## Nightly Sweep Questions
- [ ] (C261215) docs: [fact] HANDOFF.md misses v8.5: at the end of the first Done bullet add "2026-12-15 11:37: v8.5 published with the Publish button (`next`, `Nightly-backlog`, `Nightly-perf-etc`)."; in Gotchas "Version is 8.4 (cache `lifebrained-v12`)" -> "Version is 8.5 (cache `lifebrained-v13`)"; keep it under 40 lines; update "Last updated"; Q: make it?; Rec: yes (85%); HANDOFF.md, Done, Gotchas
  - A (Ricky, 2026-12-15): yes
- [x] (C261216) backlog: Efficiency: on a backlog night that builds nothing, put its lines at the top of the test sweep's report instead of a separate report and commit; Q: make it?; Rec: yes (65%); SWEEP-BACKLOG.md, When there is nothing to build; asked 2026-12-16; declined 2026-12-17
  - A (Ricky, 2026-12-16): No
## Watch (untested)
_none_
