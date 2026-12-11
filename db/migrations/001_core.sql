create schema core;
revoke all on schema core from public;
create table core.users (
  id uuid primary key default gen_random_uuid(), email text unique not null
);
create table core.sessions (
  token_hash text primary key, actor uuid not null references core.users on delete cascade,
  expires_at timestamptz not null default now() + interval '7 days'
);
create table core.codes (
  email text primary key, digest text not null, issued_at timestamptz not null,
  attempts integer not null default 0
);
create table core.mail_budget (
  hour timestamptz primary key, sent integer not null
);
alter table core.users enable row level security;
alter table core.sessions enable row level security;
alter table core.codes enable row level security;
alter table core.mail_budget enable row level security;

create function public.request_code(recipient text, code_digest text) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  insert into core.codes values (recipient, code_digest, now(), 0)
  on conflict (email) do update set digest = excluded.digest, issued_at = excluded.issued_at, attempts = 0
  where core.codes.issued_at <= now() - interval '1 minute';
  if not found then return false; end if;
  insert into core.mail_budget values (date_trunc('hour', now()), 1)
  on conflict (hour) do update set sent = core.mail_budget.sent + 1
  where core.mail_budget.sent < 100;
  if found then return true; end if;
  delete from core.codes where email = recipient;
  return false;
end;
$$;

create function public.confirm_code(recipient text, code_digest text, session_hash text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare expected text;
declare user_id uuid;
begin
  update core.codes set attempts = attempts + 1
  where email = recipient and issued_at > now() - interval '10 minutes' and attempts < 5
  returning digest into expected;
  if expected is null or expected is distinct from code_digest then return false; end if;
  delete from core.codes where email = recipient;
  insert into core.users (email) values (recipient)
  on conflict (email) do update set email = excluded.email returning id into user_id;
  insert into core.sessions (token_hash, actor) values (session_hash, user_id);
  return true;
end;
$$;

create function public.session_actor(session_hash text) returns uuid
language sql stable security definer set search_path = '' as $$
  select actor from core.sessions where token_hash = session_hash and expires_at > now();
$$;

create function public.close_session(session_hash text) returns void
language sql security definer set search_path = '' as $$
  delete from core.sessions where token_hash = session_hash;
$$;

create function core.actor() returns uuid
language sql stable set search_path = '' as $$
  select public.session_actor(current_setting('imiximik.session', true));
$$;
create table core.admins (actor uuid primary key references core.users on delete cascade);
create table core.preferences (
  actor uuid primary key references core.users on delete cascade,
  enabled boolean not null default false
);
create table core.visits (day date primary key, total bigint not null check (total > 0));
create table core.paid_sessions (
  session_id text primary key,
  event_id text not null unique,
  actor uuid not null references core.users on delete cascade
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
    'analytics', coalesce((select enabled from core.preferences where actor = core.actor()), false),
    'paid', exists(select from core.paid_sessions where actor = core.actor())
  );
$$;

create function public.admin_summary() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not exists(select from core.admins where actor = core.actor()) then
    raise insufficient_privilege using message = 'Admin role required';
  end if;
  return jsonb_build_object('visitsToday', coalesce(
    (select total from core.visits where day = (now() at time zone 'UTC')::date), 0));
end;
$$;

create function public.set_analytics(enabled boolean) returns void
language sql security definer set search_path = '' as $$
  insert into core.preferences values (core.actor(), enabled)
  on conflict (actor) do update set enabled = excluded.enabled;
$$;

create function public.record_visit() returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform 1 from core.preferences where actor = core.actor() and enabled for update;
  if found then
    insert into core.visits values ((now() at time zone 'UTC')::date, 1)
    on conflict (day) do update set total = core.visits.total + 1;
  end if;
end;
$$;

create function public.record_payment(event_id text, session_id text, actor uuid) returns void
language sql security definer set search_path = '' as $$
  insert into core.paid_sessions (event_id, session_id, actor)
  select event_id, session_id, actor where exists(select from core.users where id = $3)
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

revoke all on function public.request_code(text,text), public.confirm_code(text,text,text),
  public.session_actor(text), public.close_session(text), public.account_status(), public.admin_summary(),
  public.set_analytics(boolean), public.record_visit(), public.record_payment(text,text,uuid), public.reserve_ai(uuid)
  from public;
grant execute on function public.request_code(text,text), public.confirm_code(text,text,text),
  public.session_actor(text), public.close_session(text), public.account_status(), public.admin_summary(),
  public.set_analytics(boolean), public.record_visit(), public.record_payment(text,text,uuid), public.reserve_ai(uuid)
  to imiximik_app;
