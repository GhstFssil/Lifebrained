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

## Nightly Sweep Questions
- [ ] (C261214) perf-etc: if the saved data on a device can't be read, the app shows the example data and the first change overwrites it (signed in, it could then replace the account's copy too; from reading the code, not tried); Q: keep a copy of the unreadable data and show a notice instead?; Rec: yes (75%); app.js loadLocal, boot; asked 2026-12-15
  - A (Ricky, 2026-12-15): yes
- [ ] (C261214) perf-etc: when the home server is down, the error page is shown even though the app is saved on the device (only a lost connection falls back to it); Q: open the saved app on server errors too?; Rec: yes (85%); sw.js fetch; asked 2026-12-15
  - A (Ricky, 2026-12-15): yes
- [ ] (C261214) perf-etc: the CNAME file is left over from GitHub Pages, which no longer hosts the app; Q: delete it?; Rec: yes (55%); CNAME; asked 2026-12-15
  - A (Ricky, 2026-12-15): yes
- [ ] (C261214) perf-etc: Efficiency: write tests/sql.sh so the database check is one command; Q: make it?; Rec: yes (75%); tests/sql.sh, SWEEP-TESTS.md sql area; asked 2026-12-15
  - A (Ricky, 2026-12-15): yes
- [ ] (C261214) perf-etc: Efficiency: keep the app starts with empty, damaged and very old saved data as a test; Q: make it?; Rec: yes (60%); tests/, slice 5 edge starts; asked 2026-12-15
  - A (Ricky, 2026-12-15): yes
- [ ] (C261215) docs: [fact] HANDOFF.md misses v8.5: at the end of the first Done bullet add "2026-12-15 11:37: v8.5 published with the Publish button (`next`, `Nightly-backlog`, `Nightly-perf-etc`)."; in Gotchas "Version is 8.4 (cache `lifebrained-v12`)" -> "Version is 8.5 (cache `lifebrained-v13`)"; keep it under 40 lines; update "Last updated"; Q: make it?; Rec: yes (85%); HANDOFF.md, Done, Gotchas
  - A (Ricky, 2026-12-15): yes
## Watch (untested)
_none_
