-- Run in Supabase SQL Editor after schema.sql. Safe to run again.
begin;
alter table public.profiles
  add column if not exists fitness_settings jsonb not null default '{}'::jsonb;

-- Only opted-in display names and weekly training-day totals appear here.
-- A training day earns 10 points when at least one workout item is checked.
create or replace view public.weekly_fitness_leaderboard as
with scores as (
  select p.id,
    left(coalesce(nullif(trim(p.fitness_settings->>'nickname'), ''), 'Athlete'), 32) as display_name,
    count(distinct c.check_date)::integer * 10 as points,
    count(distinct c.check_date)::integer as training_days
  from public.profiles p
  left join public.daily_checks c on c.user_id = p.id
    and c.category = 'workout' and c.completed
    and c.check_date >= date_trunc('week', now() at time zone 'UTC')::date
    and c.check_date < date_trunc('week', now() at time zone 'UTC')::date + 7
  where p.fitness_settings->>'leaderboard' = 'true'
  group by p.id, p.fitness_settings
)
select display_name, points, training_days,
  dense_rank() over (order by points desc)::integer as rank
from scores;
commit;
