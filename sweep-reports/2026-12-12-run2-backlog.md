# Nightly backlog sweep, 2026-12-12 run 2

Branch `Nightly-backlog`. Merged in `origin/main` and `origin/Nightly-perf-etc` (no conflicts). Run 2 of the night (Ricky's exception).

## Share
Answered questions first: "Skip to dos" (Ricky: yes) and the backlog `Efficiency:` entry for the test helpers (Ricky: yes). Both built, so the night stopped at two items. The perf-etc `Efficiency:` entry (tools/perf.js) is the perf-etc sweep's own change and was left for it. Not reached: Planned Pay Date for bills, task sub-orders, packing checklist.

## Built
1. **Skip to dos** (from Ricky's answer). A to do's edit sheet has a Skip button beside Delete (open to dos only). Skipping finishes it with `skipped: true`: no time is logged, a repeating one spawns its next date as usual, a one-off leaves the open list. Logs has a "Skipped" section (with its own Clear all) under Completed; Completed's list and Clear all, Pattern View's "To dos done" (`patRecs`) and the category/project done counts (`trackSub`) leave skipped ones out. A skipped row reads "Skipped <when>"; its edit sheet shows "Skipped" / "Skipped on", and unticking it (or the row's check) reopens it (`reopenTask` clears `skipped`). Skipping a supertask skips its open subtasks; a supertask whose subtasks are all finished completes, as skipped only if all of them were skipped. Undo via the toast. User guide (To do) and ARCHITECTURE.md (Data) updated. Additive: a new optional field, no `normalize()` change, no SQL change. Test: `tests/todos.js` (new, light and dark): ALL PASS.
2. **Test helpers** (Efficiency answer). `tests/helpers.js` `open()` takes `ui` to seed `lifebrained-ui` (e.g. `{msub:'accounts'}`), and `saved(page, check)` waits up to 3 s for the app's save. `tests/README.md` updated. Checked by `tests/todos.js` (uses both) and `tests/money.js` (unchanged, still ALL PASS).

## BACKLOG.md on main
- Removed both answered questions; parked both under "Built on Nightly-backlog".
- Asked note: the perf-etc Efficiency question is answered, so no asked dates to add; no open questions remain apart from the new one below.

## For Ricky
- Efficiency question (new): see BACKLOG.md.

## Notes
- Not checked: whether a skipped subtask should count toward a supertask's "n of m done" line (it does, as it is no longer open).
- Time and efficiency: see STATE. Biggest waste: a few app.js greps wider than needed while finding every place done to dos are counted.
Time: 2 min, efficiency 88.
