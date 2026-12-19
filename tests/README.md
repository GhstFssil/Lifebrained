# Tests

Plain node scripts using Playwright (installed globally; set `NODE_PATH` to the global `node_modules`). Each one serves the app folder with a small static server (`helpers.js`), opens it in headless Chromium at 390px in light and dark, and prints `PASS`/`FAIL` lines and a last line `ALL PASS` or `FAILED n`. Outside requests get an empty answer, so no test leaves the machine; sync is tested only against a mock Supabase server.

Run one file at a time, against a folder holding the app (`.` for this tree, or an older build):
```
timeout 115 node tests/calendar.js . | grep -E "FAIL|^ALL"
```

## Areas (SWEEP-TESTS.md)
| Area | What | File |
|---|---|---|
| todos | To dos, repeating tasks, supertasks, schedule blocks | `tests/todos.js` |
| money | accounts, bills, income, Plans, Overview | `tests/money.js` |
| calendar | calendar view, events, regular events | `tests/calendar.js` |
| patterns | Pattern View | `tests/patterns.js` (not yet) |
| settings | settings, week start, backups, user guide, sign-in and sync (mock Supabase) | `tests/settings.js` (not yet) |
| sql | `supabase-setup.sql` loaded twice into a throwaway database | `tests/sql.sh` (`sudo sh tests/sql.sh`) |

## Files
- `helpers.js`: the static server, `open(state, {tab, scheme, ui})` (a page with saved state, and `ui` the UI state such as `{msub:'accounts'}` or `{tf:'logs'}`, seeded in localStorage; console errors collected in `page.errors`), `saved(page, check)` (waits up to 3 s for the app's save, gives the saved state or null), `ok(name, cond)`.
- `offline.js`: every file `sw.js` caches exists, the app loads nothing from outside, and it starts offline with its own fonts, and on a server error.
- `starts.js`: saved data that can't be read is kept as a copy (or left untouched if no copy fits) with a notice, and a signed-in device takes the account's copy (mock Supabase).
- `calendar.js`: a repeating to do shows on each day it comes back (dot, day list, block schedule), not on the days between; a finished one doesn't. A three-day event has a dot and "Day n of 3" on each of its days only; a regular event has a dot on its weekday, none on a skipped day, and Skip saves that day only; an event added in the sheet is refused when it ends before it starts, then saves with its times.
- `todos.js`: Skip in a to do's edit sheet: a repeating one moves to its next date, a one-off leaves the open list, no time is logged, and Logs lists skipped ones under Skipped, not Completed. Then by: the second ordering, and dragging only within a day under Due date then Manual. Packing: a set, a trip built from it plus extras, ticks kept through an edit, luggage sections, delete and Undo, and old saved data. Supertasks: finishing the last subtask finishes the supertask, and a repeating one brings fresh subtasks on its next date.
- `money.js`: an account balance can be set below zero, and its field has no decimal keypad (the iPhone's has no minus key). A bill's Pay on date: a bill planned for later isn't asked about yet, the date is set and cleared in its sheet for the next unpaid one, and paying it clears the date. Expected income: asked about, not counted until confirmed, then at the amount that arrived. A bill's Paid box: paying takes it from the account, unchecking puts it back. A transfer moves money between accounts and is neither income nor spending.
