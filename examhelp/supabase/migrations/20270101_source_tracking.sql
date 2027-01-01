-- Where visitors and buyers come from (1 Jan 2027). Written by js/tth-source.js.
-- Anonymous: source, campaign tag, page and time only. Insert-only for the public site;
-- read it with the service role (SQL editor).
create table if not exists public.visits (
  id bigserial primary key,
  created_at timestamptz not null default now(),
  site text not null check (length(site) <= 40),
  page text not null check (length(page) <= 200),
  source text not null check (length(source) <= 60),
  campaign text check (campaign is null or length(campaign) <= 90),
  is_new boolean not null default false
);
alter table public.visits enable row level security;
revoke all on public.visits from anon, authenticated;
revoke all on sequence public.visits_id_seq from anon, authenticated;
grant insert (site, page, source, campaign, is_new) on public.visits to anon, authenticated;
grant usage on sequence public.visits_id_seq to anon, authenticated;
create policy visits_insert on public.visits for insert to anon, authenticated with check (true);
create index if not exists visits_created_idx on public.visits (created_at desc);

-- one row per Razorpay order: the source the buyer first came from
create table if not exists public.order_sources (
  order_id text primary key check (length(order_id) <= 40),
  created_at timestamptz not null default now(),
  product text check (product is null or length(product) <= 40),
  source text not null check (length(source) <= 60),
  campaign text check (campaign is null or length(campaign) <= 90),
  landing text check (landing is null or length(landing) <= 200),
  first_seen timestamptz
);
alter table public.order_sources enable row level security;
revoke all on public.order_sources from anon, authenticated;
grant insert (order_id, product, source, campaign, landing, first_seen) on public.order_sources to anon, authenticated;
create policy order_sources_insert on public.order_sources for insert to anon, authenticated with check (true);

-- reports (service role only)
create or replace view public.visit_source_daily with (security_invoker = true) as
  select (created_at at time zone 'Asia/Kolkata')::date as day, site, source, coalesce(campaign, '') as campaign,
         count(*) as visits, count(*) filter (where is_new) as new_visitors
  from public.visits group by 1, 2, 3, 4;

create or replace view public.order_source_report with (security_invoker = true) as
  select o.created_at, o.paid_at, o.product, o.amount / 100 as rupees, o.status,
         coalesce(s.source, 'unknown') as source, s.campaign, s.landing, s.first_seen
  from public.orders o left join public.order_sources s on s.order_id = o.rzp_order_id;

revoke all on public.visit_source_daily, public.order_source_report from anon, authenticated, public;
