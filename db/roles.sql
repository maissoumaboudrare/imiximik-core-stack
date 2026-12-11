-- Run with the database owner. The password stays in the process environment.
\getenv app_password DB_APP_PASSWORD
\if :{?app_password}
\else
  \echo 'DB_APP_PASSWORD is required'
  select 1/0;
\endif
select 'create role imiximik_app login nosuperuser nocreatedb nocreaterole noinherit'
where not exists(select from pg_roles where rolname = 'imiximik_app')
\gexec
alter role imiximik_app password :'app_password';
