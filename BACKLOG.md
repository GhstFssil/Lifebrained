# Backlog
Either of us adds items here (bugs, ideas, questions). Newest at the top of each section. Delete an item when it's done (HISTORY.md records the change).
Format: `- [ ] (XYYMMDD) short description; where/how to reproduce`, X = who (C Claude, R Ricky), e.g. `(C261206)`.

## Unsorted Improvements
_none_

## Bugs
_none logged yet_

## Ideas
_none_

## Built on Nightly-backlog (not yet published)
- [x] (C261213) backlog: Planned Pay Date for bills (R261210): optional Pay on date in the bill's sheet for the next unpaid one, used by the overdue question and Plans, cleared once paid; tests/money.js
- [x] (C261213) backlog: Sub-orders for to dos (R261210): a Then by picker under Sort, dragging within a day for Manual; tests/todos.js
- [x] (C261213) backlog: Vacation Packing Checklist (R261129): To do > Packing, sets, trips and checklists by luggage; tests/todos.js

## Nightly Sweep Questions
- [ ] (C261213) perf-etc: Efficiency: fold the slice 3 timings (open, save, delete and undo a to do on the big state; sweep-reports/2026-12-13-0300-perf-etc/m3.js) into the approved tools/perf.js, so slice 3 is one command; Q: make it?; Rec: yes (80%); tools/perf.js (to be built), SWEEP-PERF-ETC.md Slices
  - A (Ricky, 2026-12-13): yes
- [ ] (C261213) perf-etc: index.html loads Google Fonts before first paint and sw.js doesn't cache them (slow first screen, system fonts offline); Q: self-host Inter and Space Grotesk (woff2, OFL licence) and cache them in sw.js?; Rec: yes (60%); index.html head, sw.js file list
  - A (Ricky, 2026-12-14): yes
## Watch (untested)
_none_
