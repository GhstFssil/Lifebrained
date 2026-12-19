#!/bin/sh
# sql area: supabase-setup.sql loaded twice into a throwaway database, then the access rules checked.
# Needs the local Postgres (if `pg_lsclusters` shows it down: `sudo pg_ctlcluster 17 main start`, `stop` after).
# Run: sudo sh tests/sql.sh   (uses the postgres user via su; prints PASS/FAIL lines, last line ALL PASS or FAILED n)
here=$(cd "$(dirname "$0")/.." && pwd)
db=lifebrained_sql_test
tmp=$(mktemp -d)
chmod a+rx "$tmp"
cp "$here/supabase-setup.sql" "$tmp/setup.sql"
cat > "$tmp/stub.sql" <<'SQL'
-- stand-in for Supabase's built-ins: roles, auth.users, auth.uid()
do $$ begin
  if not exists (select 1 from pg_roles where rolname = 'anon') then create role anon nologin; end if;
  if not exists (select 1 from pg_roles where rolname = 'authenticated') then create role authenticated nologin; end if;
end $$;
create schema auth;
create table auth.users (id uuid primary key default gen_random_uuid(), email text);
create function auth.uid() returns uuid language sql stable as $f$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $f$;
grant usage on schema auth to anon, authenticated;
grant execute on function auth.uid() to anon, authenticated;
grant usage on schema public to anon, authenticated;
alter default privileges in schema public grant all on tables to anon, authenticated;
SQL
cat > "$tmp/check.sql" <<'SQL'
\set QUIET on
create temp table r (ok boolean, msg text);
grant all on r to anon, authenticated;
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'a@x.test'), ('00000000-0000-0000-0000-00000000000b', 'b@x.test');
insert into r select bool_and(c.relrowsecurity) and count(*) = 2, 'row level security on for both tables'
  from pg_class c where c.relname in ('lifebrained_state','lifebrained_backups') and c.relnamespace = 'public'::regnamespace;
set role authenticated; set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
insert into public.lifebrained_state (user_id, data) values ('00000000-0000-0000-0000-00000000000a', '{"x":1}');
insert into public.lifebrained_backups (data, note) values ('{"x":1}', 'n');
insert into r select count(*) = 1, 'a person reads and adds their own rows' from public.lifebrained_state;
update public.lifebrained_state set data = '{"x":2}', rev = rev + 1;
insert into r select count(*) = 1, 'a person changes their own state row' from public.lifebrained_state where rev = 2;
do $$ begin insert into public.lifebrained_state (user_id, data) values ('00000000-0000-0000-0000-00000000000b', '{}');
  insert into r values (false, 'cannot add a row for someone else');
exception when insufficient_privilege then insert into r values (true, 'cannot add a row for someone else'); end $$;
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000b';
insert into r select count(*) = 0, 'another person sees none of it' from public.lifebrained_state;
insert into r select count(*) = 0, 'another person sees none of the backups' from public.lifebrained_backups;
delete from public.lifebrained_backups;
reset role; set role authenticated; set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
insert into r select count(*) = 1, 'another person cannot delete their backups' from public.lifebrained_backups;
delete from public.lifebrained_backups;
insert into r select count(*) = 0, 'a person removes their own backups' from public.lifebrained_backups;
reset role; set role anon;
do $$ begin perform 1 from public.lifebrained_state;
  insert into r values (false, 'signed-out visitors are shut out');
exception when insufficient_privilege then insert into r values (true, 'signed-out visitors are shut out'); end $$;
reset role;
select case when ok then 'PASS ' else 'FAIL ' end || msg from r;
SQL
chmod a+r "$tmp"/*
pg() { su postgres -c "psql -X -q -v ON_ERROR_STOP=1 -d $db $*"; }
su postgres -c "dropdb --if-exists $db && createdb $db" || { echo "FAIL could not make the database"; echo "FAILED 1"; exit 1; }
fails=0
for f in stub setup setup; do
  if ! pg -f "$tmp/$f.sql" >/dev/null 2>"$tmp/err"; then echo "FAIL loading $f.sql"; cat "$tmp/err"; fails=$((fails+1)); fi
done
[ $fails = 0 ] && echo "PASS supabase-setup.sql loads twice"
if [ $fails = 0 ]; then
  pg -t -A -f "$tmp/check.sql" >"$tmp/out" 2>"$tmp/err" || { echo "FAIL checks stopped"; cat "$tmp/err"; fails=$((fails+1)); }
  cat "$tmp/out"
  fails=$((fails+$(grep -c '^FAIL' "$tmp/out")))
fi
su postgres -c "dropdb --if-exists $db"
rm -rf "$tmp"
if [ $fails = 0 ]; then echo "ALL PASS"; else echo "FAILED $fails"; exit 1; fi
