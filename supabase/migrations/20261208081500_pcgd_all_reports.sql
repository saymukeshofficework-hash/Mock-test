alter table public.pcgd_attempts
  add column wrong_details jsonb not null default '[]'::jsonb
  check (case when jsonb_typeof(wrong_details) = 'array'
              then jsonb_array_length(wrong_details) <= 100 and octet_length(wrong_details::text) <= 450000
              else false end);
grant insert (wrong_details) on public.pcgd_attempts to authenticated;

create function pcgd_private.all_reports(student_email text, before_time timestamptz, before_id uuid)
returns setof public.pcgd_attempts
language plpgsql stable security definer set search_path = ''
as $$
declare target uuid := (select auth.uid());
declare matches integer;
begin
  if target is null then
    raise exception 'Sign in required' using errcode = '42501';
  end if;
  if student_email is not null then
    if not exists (select 1 from pcgd_private.mentors m where m.user_id = target) then
      raise exception 'Mentor access required' using errcode = '42501';
    end if;
    if length(trim(student_email)) not between 3 and 254 then return; end if;
    select count(*), min(u.id::text)::uuid into matches, target
      from auth.users u where lower(u.email) = lower(trim(student_email));
    if matches > 1 then raise exception 'Ambiguous account' using errcode = '22023'; end if;
    if target is null then return; end if;
  end if;
  return query
    select a.* from public.pcgd_attempts a
    where a.user_id = target
      and (before_time is null or (a.created_at, a.attempt_id) < (before_time, before_id))
    order by a.created_at desc, a.attempt_id desc
    limit 11;
end;
$$;
revoke all on function pcgd_private.all_reports(text,timestamptz,uuid) from public, anon, authenticated;
grant execute on function pcgd_private.all_reports(text,timestamptz,uuid) to authenticated;

create function public.pcgd_all_reports(student_email text, before_time timestamptz, before_id uuid)
returns table (attempt_id uuid, test_no smallint, choices text, verdicts text, sections text, wrong_details jsonb, created_at timestamptz)
language sql stable security invoker set search_path = ''
as $$
  select a.attempt_id, a.test_no, a.choices, a.verdicts, a.sections, a.wrong_details, a.created_at
  from pcgd_private.all_reports(student_email, before_time, before_id) a
  order by a.created_at desc, a.attempt_id desc
$$;
revoke all on function public.pcgd_all_reports(text,timestamptz,uuid) from public, anon, authenticated;
grant execute on function public.pcgd_all_reports(text,timestamptz,uuid) to authenticated;
notify pgrst, 'reload schema';
