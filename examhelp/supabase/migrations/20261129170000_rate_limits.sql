-- Rate limiter (29 Nov 2026): fixed-window hit counter used by Edge Functions
-- (notes-checkout, testhub-admin) to slow down abuse. Only the service role can call it.
create table if not exists public.rate_limits (
  key text not null check (length(key) <= 200),
  bucket timestamptz not null,
  hits int not null default 0,
  primary key (key, bucket)
);
alter table public.rate_limits enable row level security;
revoke all on public.rate_limits from anon, authenticated;

-- Adds p_add hits to key's current window and returns true while hits <= p_max.
-- p_add = 0 only checks (used to see if an IP is already blocked).
create or replace function public.rate_hit(p_key text, p_window_seconds int, p_max int, p_add int default 1)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  b timestamptz := to_timestamp(floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds);
  n int;
begin
  insert into public.rate_limits as r (key, bucket, hits) values (p_key, b, p_add)
  on conflict (key, bucket) do update set hits = r.hits + p_add
  returning hits into n;
  -- light cleanup of old windows
  if random() < 0.02 then
    delete from public.rate_limits where bucket < now() - interval '1 day';
  end if;
  return n <= p_max;
end;
$$;
revoke all on function public.rate_hit(text, int, int, int) from public, anon, authenticated;
grant execute on function public.rate_hit(text, int, int, int) to service_role;
