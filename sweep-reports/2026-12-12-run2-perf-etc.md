# Nightly 2026-12-12 run 2: performance & etc., slice 2

**Share:** slice 2, `app.js` lines 829 to 1638 of 2452 (`hourLabel` through `organizeHTML`: the block schedule, timers and repeats, filters and rows, the Today, To do, Logs, Money, Calendar views, `render`, Pattern View, sheets, the guide, organize). Setup: `Nightly-perf-etc` existed; `origin/main` and `origin/Nightly-backlog` merged in cleanly.

## Measured
Last night's big state (858 KB, `sweep-reports/2026-12-12-perf-etc/bigstate.js`) in headless Chromium at 390px. Each view's redraw was timed by clicking its own button 8 times (median), since `app.js` is a closed function and `render()` can't be called from outside (`rt.js`, `prof.js` in `sweep-reports/2026-12-12-run2-perf-etc/`).
- To do > Logs was the one hot path: 589 ms and 26,125 nodes per redraw. `doneBucket` alone took 366 ms: it called `toLocaleDateString` (a new date formatter) once per done to do (about 1,460). Building 26k nodes, mostly inside closed groups, took most of the rest.
- Calendar: 78 ms (32 more `toLocaleDateString` calls a draw, plus bills per day). Today 66, To do 85 (4,744 nodes), Money 54, Patterns 47 ms.
- Saves per action: one localStorage write after a to do toggle on views that have one, none elsewhere, same as before. No timers in this slice.

## Built
- Every `toLocaleDateString` call in the slice (`doneBucket`, `viewCalendar`, `render`'s header, `patSpan`, `patRange`) now uses the cached formatter `dfmt` that slice 1 added. Output is the same: 64,000 dates over the 8 option sets matched in node (`eq3.js`); all 16 screens (Today, To do, Logs, Money, Calendar, Patterns month/week/year, in light and dark) matched the build before the change for body HTML, full-page pixels and the saved data after a toggle, with no console errors (`same.js`). `tests/calendar.js`, `tests/todos.js`: ALL PASS.

| Redraw (big state) | Before | After |
|---|---|---|
| To do > Logs | 589 ms | 276 ms |
| Calendar | 78 ms | 66 ms |
| Calendar, next month | 86 ms | 76 ms |

## Economy
Every function in the slice is used (each name appears at least twice in `app.js`/`index.html`). Nothing found said twice.

## For Ricky
- Logs draws every done to do and every time entry (26k nodes) even though only the newest group starts open. Drawing a closed group's rows only when it is opened would take Logs from about 276 ms to an estimated 60 ms on a year of data. Risk: the groups' open/close wiring and the "Clear all" counts; a user would notice nothing. Rec: yes (70%). Logged in BACKLOG.md.

## Setup oddity
The comparison first showed false differences on Today and Calendar: last night's `same.js` froze only `Date.now`, and the plan and Now bar read `new Date()`. The same build compared against itself failed the same way. With both frozen to one instant (this run's `same.js`), everything matched.

## Time and efficiency
9 min, efficiency 74. Biggest waste: the redraw timer took three tries (calling `render()` from outside fails, and Playwright's click is blocked by the ask modal), and the clock-skewed comparison needed a self-check and a re-run.

Improvement proposed: SWEEP-PERF-ETC.md should say how to time a redraw here (click the view's own button inside `page.evaluate`; `render()` is private and `page.click` is blocked by the ask modal).
