-- Invoke with psql --single-transaction from the repository root.
select pg_advisory_xact_lock(4831720);
create table if not exists public.imiximik_migrations (version text primary key);
select not exists(select from public.imiximik_migrations where version = '001') as pending \gset
\if :pending
  \ir migrations/001_core.sql
  insert into public.imiximik_migrations values ('001');
\endif
