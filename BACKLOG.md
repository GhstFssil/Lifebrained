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

## Nightly Sweep Questions
- [ ] (C261212) docs: [fact] HANDOFF.md still says version 7: Gotchas "Version is 7; the next release makes it 8." -> "Version is 8 (cache `lifebrained-v10`); the next whole release makes it 9."; Done, add "2026-12-12: 7.2 published (`Nightly-backlog` and `Nightly-perf-etc` merged), then 8 (the service worker revalidates with the server so Safari shows new deploys)."; update "Last updated"; Q: make it?; Rec: yes (90%); HANDOFF.md, Gotchas and Done; asked 2026-12-13; asked 2026-12-13 (now 8.2, cache `lifebrained-v11`)
  - A (Ricky, 2026-12-13): yes
- [ ] (C261213) backlog: Sub-orders for to dos (R261210): a second ordering, e.g. Date then custom; Q: should it be a "Then by" picker beside Sort (Due date already breaks same-day ties by your Manual order), and with Due date then Manual, can you drag to dos within a day?; Rec: yes, a "Then by" picker, dragging within a day for Manual (60%); app.js SORTS and the to do list's sort (~lines 1180-1210); asked 2026-12-13
  - A (Ricky, 2026-12-13): yes, a "Then by" picker, dragging within a day for Manual
- [ ] (C261213) backlog: Vacation Packing Checklist (R261129): editable titled standard sets, per-trip extras, a section per piece of luggage; Q: where should it live and how should it look?; Rec: a "Packing" view in the To do tab: your sets listed and edited there, a trip built by ticking sets plus extra items, shown as checklists grouped by luggage (55%); app.js new view, normalize() (additive new array); asked 2026-12-13
  - A (Ricky, 2026-12-13): a "Packing" view in the To do tab: your sets listed and edited there, a trip built by ticking sets plus extra items, shown as checklists grouped by luggage
- [ ] (C261213) perf-etc: Efficiency: fold the slice 3 timings (open, save, delete and undo a to do on the big state; sweep-reports/2026-12-13-0300-perf-etc/m3.js) into the approved tools/perf.js, so slice 3 is one command; Q: make it?; Rec: yes (80%); tools/perf.js (to be built), SWEEP-PERF-ETC.md Slices
  - A (Ricky, 2026-12-13): yes
- [ ] (C261213) backlog: Efficiency: say in SWEEP-BACKLOG.md (Efficiency answers) that the backlog sweep builds other sweeps' answered efficiency entries and may read just the section of their sweep file it changes; Q: make it?; Rec: yes (80%); SWEEP-BACKLOG.md, Efficiency answers; asked 2026-12-13
- [ ] (C261213) perf-etc: index.html loads Google Fonts before first paint and sw.js doesn't cache them (slow first screen, system fonts offline); Q: self-host Inter and Space Grotesk (woff2, OFL licence) and cache them in sw.js?; Rec: yes (60%); index.html head, sw.js file list
## Watch (untested)
_none_
