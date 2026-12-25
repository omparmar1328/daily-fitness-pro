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
-- Custom exercise names are stored alongside the existing catalog reference.
alter table public.working_sets alter column exercise_id drop not null;
alter table public.working_sets add column if not exists custom_exercise_name text;
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'working_sets_exercise_choice'
      and conrelid = 'public.working_sets'::regclass) then
    alter table public.working_sets add constraint working_sets_exercise_choice check (
      (exercise_id is not null and custom_exercise_name is null) or
      (exercise_id is null and custom_exercise_name is not null and
       length(trim(custom_exercise_name)) between 1 and 80)
    );
  end if;
end $$;

-- Aggregate public athlete statistics for the two leaderboard periods.
create or replace view public.fitness_leaderboard_stats as
with today as (
  select (now() at time zone 'UTC')::date as d
), checks as (
  select user_id, check_date as d,
    count(*) filter (where category = 'workout') as workouts,
    count(*) filter (where category = 'nutrition') as nutrition
  from public.daily_checks where completed
  group by user_id, check_date
), sessions as (
  select s.user_id, s.training_date as d, s.id,
    sum(w.weight_kg * w.reps) as volume
  from public.workout_sessions s join public.working_sets w on w.session_id = s.id
  group by s.user_id, s.training_date, s.id having count(*) = 3
), session_days as (
  select user_id, d, count(*) as sessions, sum(volume) as volume
  from sessions group by user_id, d
), active as (
  select user_id, d from checks where workouts > 0
  union select user_id, d from session_days
), active_runs as (
  select user_id, d, d - (row_number() over (partition by user_id order by d))::integer as run
  from active where d <= (select d from today)
), runs as (
  select user_id, max(d) as last_day, count(*)::integer as length
  from active_runs group by user_id, run
), streaks as (
  select user_id, max(length) filter (where last_day >= (select d - 1 from today)) as streak
  from runs group by user_id
), periods as (
  select 'week'::text as period, date_trunc('week', d)::date as start from today
  union all select 'all', '-infinity'::date
), dates as (
  select user_id, d from checks union select user_id, d from session_days
), scores as (
  select p.id, t.period,
    count(*) filter (where coalesce(c.workouts, 0) > 0)::integer as training_days,
    coalesce(sum(s.sessions), 0)::integer as sessions_count,
    coalesce(sum(s.volume), 0)::numeric as total_volume_kg,
    coalesce(sum(
      case when coalesce(c.workouts, 0) > 0 then 10 else 0 end +
      case when coalesce(c.workouts, 0) >= 4 then 15 else 0 end +
      case when coalesce(c.nutrition, 0) >= 4 then 10 else 0 end +
      coalesce(s.sessions, 0) * 25 +
      case when a.d is not null and exists (
        select 1 from active prev where prev.user_id = p.id and prev.d = x.d - 1
      ) then 20 else 0 end
    ), 0)::integer as points
  from public.profiles p cross join periods t
  left join dates x on x.user_id = p.id and x.d >= t.start and x.d <= (select d from today)
  left join checks c on c.user_id = p.id and c.d = x.d
  left join session_days s on s.user_id = p.id and s.d = x.d
  left join active a on a.user_id = p.id and a.d = x.d
  where p.fitness_settings->>'leaderboard' = 'true'
  group by p.id, t.period
)
select coalesce(nullif(trim(p.fitness_settings->>'nickname'), ''), 'Athlete') as display_name,
  coalesce(nullif(p.fitness_settings->>'avatar', ''), '💪') as avatar_emoji,
  coalesce(p.fitness_settings->>'goal', '') as fitness_goal,
  s.period, s.points, s.training_days, s.sessions_count, s.total_volume_kg,
  coalesce(st.streak, 0) as streak_days,
  dense_rank() over (partition by s.period order by s.points desc)::integer as rank,
  (p.id = auth.uid()) as is_self,
  p.id as athlete_id,
  coalesce(p.fitness_settings->'avatarConfig', '{}'::jsonb) as avatar_config
from scores s join public.profiles p on p.id = s.id
left join streaks st on st.user_id = p.id;


-- Public athlete cards contain only details shared by leaderboard participants.
create or replace view public.fitness_public_athletes as
select p.id as athlete_id,
  coalesce(nullif(trim(p.fitness_settings->>'nickname'), ''), 'Athlete') as display_name,
  coalesce(p.fitness_settings->'avatarConfig', '{}'::jsonb) as avatar_config,
  case when p.fitness_settings->>'sharePhoto' = 'true'
    then coalesce(p.fitness_settings->>'profilePhoto', '') else '' end as photo,
  coalesce(p.fitness_settings->>'goal', '') as fitness_goal,
  coalesce((
    select jsonb_agg(jsonb_build_object('exercise', r.name, 'weight', r.weight) order by r.weight desc, r.name)
    from (
      select coalesce(e.name, w.custom_exercise_name) as name, max(w.weight_kg) as weight
      from public.workout_sessions s
      join public.working_sets w on w.session_id = s.id
      left join public.exercises e on e.id = w.exercise_id
      where s.user_id = p.id
      group by coalesce(e.name, w.custom_exercise_name)
      order by max(w.weight_kg) desc, coalesce(e.name, w.custom_exercise_name)
      limit 10
    ) r
  ), '[]'::jsonb) as records
from public.profiles p
where p.fitness_settings->>'leaderboard' = 'true';

commit;
