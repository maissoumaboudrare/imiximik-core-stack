begin;
insert into auth.users (id) values
 ('00000000-0000-4000-8000-000000000001'),
 ('00000000-0000-4000-8000-000000000002');
insert into core.admins values ('00000000-0000-4000-8000-000000000002');

set local role anon;
do $$
begin
  perform public.account_status();
  raise exception 'anonymous user could fetch account';
exception when insufficient_privilege then null;
end
$$;

set local role authenticated;
set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000001';
do $$
begin
  if public.account_status() <> '{"analytics":false,"paid":false}'::jsonb then
    raise exception 'account defaults invalid';
  end if;
  begin
    perform public.admin_summary();
    raise exception 'member reached admin summary';
  exception when insufficient_privilege then null;
  end;
  begin
    perform public.reserve_ai('00000000-0000-4000-8000-000000000001');
    raise exception 'member reached privileged quota RPC';
  exception when insufficient_privilege then null;
  end;
  begin
    perform public.record_payment('fixture', 'fixture', '00000000-0000-4000-8000-000000000001');
    raise exception 'member reached privileged billing RPC';
  exception when insufficient_privilege then null;
  end;
  begin
    insert into core.admins values ('00000000-0000-4000-8000-000000000001');
    raise exception 'member assigned admin access';
  exception when insufficient_privilege then null;
  end;
  perform public.record_visit();
  perform public.set_analytics(true);
  perform public.record_visit();
  perform public.set_analytics(false);
  perform public.record_visit();
end
$$;

set local role service_role;
do $$
declare actor uuid := '00000000-0000-4000-8000-000000000001';
begin
  perform public.record_payment('fixture-event', 'fixture-session', actor);
  perform public.record_payment('fixture-event', 'fixture-session', actor);
  perform public.record_payment('fixture-other-event', 'fixture-session', actor);
  for attempt in 1..10 loop
    if not public.reserve_ai(actor) then raise exception 'quota denied early'; end if;
  end loop;
  if public.reserve_ai(actor) then raise exception 'quota exceeded'; end if;
end
$$;

set local role authenticated;
do $$
begin
  if public.account_status() <> '{"analytics":false,"paid":true}'::jsonb then
    raise exception 'owner cannot read entitlement';
  end if;
end
$$;

set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000002';
do $$
begin
  if public.account_status() <> '{"analytics":false,"paid":false}'::jsonb then
    raise exception 'second user sees first user entitlement';
  end if;
  if public.admin_summary() <> '{"visitsToday":1}'::jsonb then
    raise exception 'consent checks or admin summary failed';
  end if;
end
$$;

reset role;
do $$
begin
  if (select count(*) from core.paid_sessions) <> 1 then raise exception 'duplicate payment stored'; end if;
  if (select total from core.ai_usage where bucket = 'global') <> 10 then
    raise exception 'denied attempt counted towards global quota';
  end if;
end
$$;
rollback;
