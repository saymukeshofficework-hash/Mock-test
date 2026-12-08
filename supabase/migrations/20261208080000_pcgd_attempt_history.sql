-- Run in the main TETTESTHUB login project, not the separate Exam Hub checkout project.
create schema if not exists pcgd_private;
revoke all on schema pcgd_private from public;
grant usage on schema pcgd_private to authenticated;

create table pcgd_private.mentors (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table pcgd_private.mentors enable row level security;
-- No API write permission or automatic staff enrolment.

create table public.pcgd_attempts (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  attempt_id uuid not null,
  test_no smallint not null check (test_no between 1 and 50),
  choices text not null check (choices ~ '^[ABCD-]{100}$'),
  verdicts text not null check (verdicts ~ '^[CWS]{100}$'),
  sections text not null check (sections ~ '^[123]{100}$'),
  created_at timestamptz not null default now(),
  primary key (user_id, attempt_id),
  check (regexp_replace(choices, '[ABCD]', 'X', 'g') = translate(verdicts, 'CWS', 'XX-'))
);
create index pcgd_attempts_recent_idx on public.pcgd_attempts (user_id, created_at desc, attempt_id);
alter table public.pcgd_attempts enable row level security;
revoke all on public.pcgd_attempts from public, anon, authenticated;
grant select on public.pcgd_attempts to authenticated;
grant insert (user_id, attempt_id, test_no, choices, verdicts, sections) on public.pcgd_attempts to authenticated;

create policy pcgd_read_own on public.pcgd_attempts for select
  to authenticated using ((select auth.uid()) = user_id);
create policy pcgd_submit_own on public.pcgd_attempts for insert
  to authenticated with check ((select auth.uid()) = user_id);

-- The elevated function is in a non-exposed schema; it can only access GD reports,
-- checks a separate mentor allowlist, and never returns email, phone, password or answer keys.
create function pcgd_private.find_reports(student_email text, requested_test smallint)
returns setof public.pcgd_attempts
language plpgsql stable security definer set search_path = ''
as $$
begin
  if not exists (select 1 from pcgd_private.mentors where user_id = (select auth.uid())) then
    raise exception 'Mentor access required' using errcode = '42501';
  end if;
  if student_email is null or length(student_email) not between 3 and 254
     or requested_test is null or requested_test not between 1 and 50 then
    return;
  end if;
  return query
    select a.* from public.pcgd_attempts a
    join auth.users u on u.id = a.user_id
    where lower(u.email) = lower(trim(student_email)) and a.test_no = requested_test
    order by a.created_at desc, a.attempt_id
    limit 20;
end;
$$;
revoke all on function pcgd_private.find_reports(text, smallint) from public, anon, authenticated;
grant execute on function pcgd_private.find_reports(text, smallint) to authenticated;

create function public.pcgd_mentor_reports(student_email text, requested_test smallint)
returns table (test_no smallint, choices text, verdicts text, sections text, created_at timestamptz)
language sql stable security invoker set search_path = ''
as $$
  select a.test_no, a.choices, a.verdicts, a.sections, a.created_at
  from pcgd_private.find_reports(student_email, requested_test) a
$$;
revoke all on function public.pcgd_mentor_reports(text, smallint) from public, anon, authenticated;
grant execute on function public.pcgd_mentor_reports(text, smallint) to authenticated;

notify pgrst, 'reload schema';
