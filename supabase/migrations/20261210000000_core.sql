begin;
create schema core;
revoke all on schema core from public, anon, authenticated;
create table core.admins (actor uuid primary key references auth.users on delete cascade);
create table core.preferences (
  actor uuid primary key references auth.users on delete cascade,
  enabled boolean not null default false
);
create table core.visits (day date primary key, total bigint not null check (total > 0));
create table core.paid_sessions (
  session_id text primary key,
  event_id text not null unique,
  actor uuid not null references auth.users on delete cascade
);
create table core.ai_usage (
  day date not null, bucket text not null, total integer not null check (total > 0),
  primary key (day, bucket)
);

alter table core.admins enable row level security;
alter table core.preferences enable row level security;
alter table core.visits enable row level security;
alter table core.paid_sessions enable row level security;
alter table core.ai_usage enable row level security;

create function public.account_status() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'analytics', coalesce((select enabled from core.preferences where actor = auth.uid()), false),
    'paid', exists(select from core.paid_sessions where actor = auth.uid())
  );
$$;

create function public.admin_summary() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not exists(select from core.admins where actor = auth.uid()) then
    raise insufficient_privilege using message = 'Admin role required';
  end if;
  return jsonb_build_object('visitsToday', coalesce(
    (select total from core.visits where day = (now() at time zone 'UTC')::date), 0));
end;
$$;

create function public.set_analytics(enabled boolean) returns void
language sql security definer set search_path = '' as $$
  insert into core.preferences values (auth.uid(), enabled)
  on conflict (actor) do update set enabled = excluded.enabled;
$$;

create function public.record_visit() returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform 1 from core.preferences where actor = auth.uid() and enabled for update;
  if found then
    insert into core.visits values ((now() at time zone 'UTC')::date, 1)
    on conflict (day) do update set total = core.visits.total + 1;
  end if;
end;
$$;

create function public.record_payment(event_id text, session_id text, actor uuid) returns void
language sql security definer set search_path = '' as $$
  insert into core.paid_sessions (event_id, session_id, actor)
  select event_id, session_id, actor where exists(select from auth.users where id = actor)
  on conflict do nothing;
$$;

create function public.reserve_ai(actor uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
declare today date := (now() at time zone 'UTC')::date;
begin
  if actor is null then return false; end if;
  insert into core.ai_usage values (today, 'global', 1)
  on conflict (day, bucket) do update set total = core.ai_usage.total + 1
  where core.ai_usage.total < 100;
  if not found then return false; end if;

  insert into core.ai_usage values (today, actor::text, 1)
  on conflict (day, bucket) do update set total = core.ai_usage.total + 1
  where core.ai_usage.total < 10;
  if found then return true; end if;

  update core.ai_usage set total = total - 1 where day = today and bucket = 'global';
  return false;
end;
$$;

revoke all on function public.account_status(), public.admin_summary(), public.set_analytics(boolean),
  public.record_visit(), public.record_payment(text,text,uuid), public.reserve_ai(uuid)
  from public, anon, authenticated, service_role;
grant execute on function public.account_status(), public.admin_summary(), public.set_analytics(boolean),
  public.record_visit() to authenticated;
grant execute on function public.record_payment(text,text,uuid), public.reserve_ai(uuid) to service_role;
commit;
