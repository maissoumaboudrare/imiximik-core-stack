begin;
insert into core.users (id, email) values
 ('00000000-0000-4000-8000-000000000001', 'member@example.test'),
 ('00000000-0000-4000-8000-000000000002', 'admin@example.test');
insert into core.sessions (token_hash, actor) values
 ('member-session', '00000000-0000-4000-8000-000000000001'),
 ('admin-session', '00000000-0000-4000-8000-000000000002');
insert into core.admins values ('00000000-0000-4000-8000-000000000002');

set local role imiximik_app;
set local imiximik.session = 'member-session';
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


do $$
begin
  if public.account_status() <> '{"analytics":false,"paid":true}'::jsonb then
    raise exception 'owner cannot read entitlement';
  end if;
end
$$;

set local imiximik.session = 'admin-session';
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

do $$
begin
  if not public.request_code('otp@example.test', 'fixture-code') then raise exception 'OTP issue failed'; end if;
  if public.request_code('otp@example.test', 'fixture-code') then raise exception 'OTP cooldown failed'; end if;
  if public.confirm_code('otp@example.test', 'wrong', 'new-session') then raise exception 'OTP mismatch accepted'; end if;
  if not public.confirm_code('otp@example.test', 'fixture-code', 'new-session') then raise exception 'OTP confirmation failed'; end if;
  if public.confirm_code('otp@example.test', 'fixture-code', 'other-session') then raise exception 'OTP replay accepted'; end if;
  if public.session_actor('new-session') is null then raise exception 'session lookup failed'; end if;
  perform public.close_session('new-session');
  if public.session_actor('new-session') is not null then raise exception 'session not revoked'; end if;
  if not public.request_code('limit@example.test', 'fixture-code') then raise exception 'OTP issue failed'; end if;
  for attempt in 1..5 loop
    if public.confirm_code('limit@example.test', 'wrong', 'another') then raise exception 'wrong code accepted'; end if;
  end loop;
  if public.confirm_code('limit@example.test', 'fixture-code', 'another') then raise exception 'attempt limit failed'; end if;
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
