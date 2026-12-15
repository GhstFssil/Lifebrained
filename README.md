# Lifebrained

To dos with timers, repeats, categories, projects and a day plan; money across accounts with bills, planned expenses, expected income, debts and goals; packing lists for trips; and a calendar with regular and multi-day events. A static, installable PWA: no build step; optional sync through the Tavern account.

## Deploy (home server)
Ricky's home server serves the `main` branch (Caddy, put online by a Cloudflare Tunnel) at https://lifebrained.theunassumingtavern.dev. Pushing `main` to the server's repo publishes it. Each release's zip (in `/srv/releases/lifebrained/` on the server) is an archive copy.

## Data
Everything is saved in the browser's localStorage on the device you use, so each device or browser keeps its own copy. Without an account, data stays on that device only; Settings › Backup file saves and restores a backup file. With an account (below), data syncs to Supabase and a copy is saved there every day. First launch shows example entries; "Clear them" removes them.

## Accounts and sync (Supabase)
Each person signs in with a Tavern account (email and password; sign-up also asks a display name and a username), the same account as the other Tavern apps, and sees only their own data. Changes save on the device first and sync in the background, so the app keeps working offline. If two devices both changed things before syncing, the app asks which version to keep and saves the other as a cloud backup.

## Supabase setup (one time)
Lifebrained uses the Tavern project (the same Supabase project as BLOODSOUP HELL Companion), so one Tavern account signs in to every Tavern app. Its tables were added there with `supabase-setup.sql`. On the Tavern project, Authentication › URL Configuration must list https://lifebrained.theunassumingtavern.dev under Redirect URLs (the Site URL stays BSH's), or password-reset emails open BSH's site. The steps below are for setting up a fresh project.
1. Create a free project at supabase.com.
2. SQL Editor › New query: paste all of `supabase-setup.sql` and press Run (safe to run again).
3. Fresh project only: Authentication › URL Configuration: set Site URL to https://lifebrained.theunassumingtavern.dev, so confirmation and password-reset emails link back to the app.
4. Optional: Authentication › Sign In / Providers › Email: turn off "Confirm email" to skip the confirmation email at sign-up. Supabase's built-in email service only sends a few emails per hour; for more, add your own SMTP under Authentication › Emails › SMTP Settings.
5. Project Settings › API Keys (or API): copy the Project URL and the publishable key into `config.js` before deploying, so nobody has to type them. They can also be entered in the app under Settings › Account › Set up accounts.

Only the publishable key may go in `config.js` (it is public by design). Never use the secret or service_role key in the app.

On iPhone, emails that confirm an account or reset a password open in Safari, not in the home-screen app. Finish there, then sign in from the home-screen app.

Free Supabase projects can be paused after a stretch of no use. The app keeps working offline from the device either way; restore the project from the Supabase dashboard if that happens.

The Supabase JavaScript library (MIT license) is included in `vendor/` so the app works offline.

## Updating
The version is `APP_VERSION` in `app.js` and the cache name is `CACHE` in `sw.js`. Both are bumped with every push to `main` that makes a release (anything but docs, `tests/` and `tools/`), or installed copies may keep showing the old files. Each such push also makes a release with the app zip on the server. Keep the app at the same address: saved data belongs to it.

## Files
See `ARCHITECTURE.md` for what each file does. The `lb-icon-*` icons have new file names since 0.3 so iPhone picks up the LB icon when the app is added to the home screen again; iPhone never updates the icon of an app that is already on the home screen.
