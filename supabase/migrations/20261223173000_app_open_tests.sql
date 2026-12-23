-- Android app only: any registered user can open and score every test the app lists (owner, 23 Dec 2026).
-- The website keeps get_test_questions / score_test_attempt and the test_content policy, so its locks do not change.
create or replace function public.app_can_open(p_test_id text)
returns boolean language sql stable security definer set search_path = '' as $$
  select auth.uid() is not null
    and coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) = false
    and p_test_id not like 'cpct-typing%'
    and not exists (select 1 from public.profiles p where p.id = auth.uid() and p.status is distinct from 'active');
$$;

-- Answers are removed by get_test_questions, as on the website.
create or replace function public.app_get_test_questions(p_test_id text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.app_can_open(p_test_id) then
    raise exception 'login required' using errcode = '42501';
  end if;
  return public.get_test_questions(p_test_id);
end;
$$;

create or replace function public.app_score_test_attempt(p_test_id text, p_answers jsonb)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.app_can_open(p_test_id) then
    raise exception 'login required' using errcode = '42501';
  end if;
  return public.score_test_attempt(p_test_id, p_answers);
end;
$$;

revoke all on function public.app_can_open(text) from public, anon, authenticated;
revoke all on function public.app_get_test_questions(text) from public, anon;
revoke all on function public.app_score_test_attempt(text, jsonb) from public, anon;
grant execute on function public.app_get_test_questions(text) to authenticated;
grant execute on function public.app_score_test_attempt(text, jsonb) to authenticated;
