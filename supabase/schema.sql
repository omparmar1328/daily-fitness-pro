-- Daily Fitness Pro — Complete Supabase Schema with Accounts & Row Level Security
-- Safe to run on a brand-new Supabase project OR an existing project using the initial schema.
-- Run this entire file in the Supabase Dashboard -> SQL Editor.

begin;

-- Ensure pgcrypto/gen_random_uuid is available
create extension if not exists pgcrypto;

-- 1. User profiles (automatically populated on sign-up)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  start_date date not null default current_date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Exercise catalog (shared reference data)
create table if not exists public.exercises (
  id bigint generated always as identity primary key,
  training_day text not null,
  name text not null unique,
  muscle text not null,
  target_sets integer not null default 3 check (target_sets > 0),
  min_reps integer not null default 12 check (min_reps > 0),
  max_reps integer not null default 15 check (max_reps >= min_reps)
);

-- 3. Historical workout sessions (each save creates a new row; never overwritten automatically)
create table if not exists public.workout_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid(),
  training_date date not null,
  training_day text not null,
  notes text,
  created_at timestamptz not null default now()
);

-- 4. Working sets belonging to a workout session
create table if not exists public.working_sets (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.workout_sessions(id) on delete cascade,
  exercise_id bigint not null references public.exercises(id),
  set_number integer not null check (set_number > 0),
  weight_kg numeric(8,2) not null check (weight_kg >= 0),
  reps integer not null check (reps > 0),
  unique (session_id, exercise_id, set_number)
);

-- 5. Daily workout & nutrition checklist ticks (stored separately from weight logs)
create table if not exists public.daily_checks (
  user_id uuid not null default auth.uid(),
  check_date date not null,
  category text not null check (category in ('workout', 'nutrition')),
  item_key text not null,
  completed boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, check_date, category, item_key)
);

-- Upgrade columns safely if the initial schema was already applied
alter table public.workout_sessions
  add column if not exists notes text;

alter table public.workout_sessions
  alter column user_id set default auth.uid();

alter table public.daily_checks
  add column if not exists updated_at timestamptz not null default now();

alter table public.daily_checks
  alter column user_id set default auth.uid();

-- Attach foreign keys to auth.users only if not already present
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'workout_sessions_user_id_fkey'
      and conrelid = 'public.workout_sessions'::regclass
  ) then
    alter table public.workout_sessions
      add constraint workout_sessions_user_id_fkey
      foreign key (user_id) references auth.users(id) on delete cascade not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'daily_checks_user_id_fkey'
      and conrelid = 'public.daily_checks'::regclass
  ) then
    alter table public.daily_checks
      add constraint daily_checks_user_id_fkey
      foreign key (user_id) references auth.users(id) on delete cascade not valid;
  end if;
end $$;

-- Helpful indexes for fast history & dashboard queries
create index if not exists workout_sessions_user_date_idx
  on public.workout_sessions (user_id, training_date desc, created_at desc);

create index if not exists working_sets_session_idx
  on public.working_sets (session_id);

create index if not exists working_sets_exercise_idx
  on public.working_sets (exercise_id, session_id);

create index if not exists daily_checks_user_date_idx
  on public.daily_checks (user_id, check_date);

-- Auto-create a profile row when a new user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, start_date)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(new.email, '@', 1)),
    current_date
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Keep updated_at current on profile & check updates
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_touch_updated_at on public.profiles;
create trigger profiles_touch_updated_at
  before update on public.profiles
  for each row execute function public.touch_updated_at();

drop trigger if exists daily_checks_touch_updated_at on public.daily_checks;
create trigger daily_checks_touch_updated_at
  before update on public.daily_checks
  for each row execute function public.touch_updated_at();

-- Enable Row Level Security (RLS) on every table
alter table public.profiles enable row level security;
alter table public.exercises enable row level security;
alter table public.workout_sessions enable row level security;
alter table public.working_sets enable row level security;
alter table public.daily_checks enable row level security;

-- Profiles: each user manages only their own profile
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
  on public.profiles for select
  to authenticated
  using (auth.uid() = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles for insert
  to authenticated
  with check (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Exercises: read-only catalog for visitors and signed-in users
drop policy if exists "exercises_read_all" on public.exercises;
create policy "exercises_read_all"
  on public.exercises for select
  to anon, authenticated
  using (true);

-- Workout sessions: strictly scoped to owner (auth.uid() = user_id)
drop policy if exists "workout_sessions_select_own" on public.workout_sessions;
create policy "workout_sessions_select_own"
  on public.workout_sessions for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "workout_sessions_insert_own" on public.workout_sessions;
create policy "workout_sessions_insert_own"
  on public.workout_sessions for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "workout_sessions_update_own" on public.workout_sessions;
create policy "workout_sessions_update_own"
  on public.workout_sessions for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "workout_sessions_delete_own" on public.workout_sessions;
create policy "workout_sessions_delete_own"
  on public.workout_sessions for delete
  to authenticated
  using (auth.uid() = user_id);

-- Working sets: strictly scoped through parent workout_sessions owner
drop policy if exists "working_sets_select_own" on public.working_sets;
create policy "working_sets_select_own"
  on public.working_sets for select
  to authenticated
  using (
    exists (
      select 1 from public.workout_sessions s
      where s.id = working_sets.session_id
        and s.user_id = auth.uid()
    )
  );

drop policy if exists "working_sets_insert_own" on public.working_sets;
create policy "working_sets_insert_own"
  on public.working_sets for insert
  to authenticated
  with check (
    exists (
      select 1 from public.workout_sessions s
      where s.id = working_sets.session_id
        and s.user_id = auth.uid()
    )
  );

drop policy if exists "working_sets_update_own" on public.working_sets;
create policy "working_sets_update_own"
  on public.working_sets for update
  to authenticated
  using (
    exists (
      select 1 from public.workout_sessions s
      where s.id = working_sets.session_id
        and s.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.workout_sessions s
      where s.id = working_sets.session_id
        and s.user_id = auth.uid()
    )
  );

drop policy if exists "working_sets_delete_own" on public.working_sets;
create policy "working_sets_delete_own"
  on public.working_sets for delete
  to authenticated
  using (
    exists (
      select 1 from public.workout_sessions s
      where s.id = working_sets.session_id
        and s.user_id = auth.uid()
    )
  );

-- Daily checks: strictly scoped to owner (auth.uid() = user_id)
drop policy if exists "daily_checks_select_own" on public.daily_checks;
create policy "daily_checks_select_own"
  on public.daily_checks for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "daily_checks_insert_own" on public.daily_checks;
create policy "daily_checks_insert_own"
  on public.daily_checks for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "daily_checks_update_own" on public.daily_checks;
create policy "daily_checks_update_own"
  on public.daily_checks for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "daily_checks_delete_own" on public.daily_checks;
create policy "daily_checks_delete_own"
  on public.daily_checks for delete
  to authenticated
  using (auth.uid() = user_id);

-- Seed the 35 exercises (idempotent)
insert into public.exercises (training_day, name, muscle, target_sets, min_reps, max_reps) values
  ('Push A', 'Dumbbell Flat Bench Press', 'Chest', 3, 12, 15),
  ('Push A', 'Dumbbell Incline Bench Press', 'Upper chest', 3, 12, 15),
  ('Push A', 'Cable Chest Fly', 'Chest', 3, 12, 15),
  ('Push A', 'Cable Triceps Pushdown', 'Triceps', 3, 12, 15),
  ('Push A', 'Dumbbell Lateral Raise', 'Side delts', 3, 12, 15),
  ('Push A', 'Cable Crunches', 'Abs', 3, 12, 15),
  ('Pull A', 'Wide-Grip Lat Pulldown', 'Lats', 3, 12, 15),
  ('Pull A', 'Bent-Over Barbell Rows', 'Mid back', 3, 12, 15),
  ('Pull A', 'Dumbbell Biceps Curl', 'Biceps', 3, 12, 15),
  ('Pull A', 'Hammer Curl', 'Brachialis, forearms', 3, 12, 15),
  ('Pull A', 'Reverse Cable Fly', 'Rear delts', 3, 12, 15),
  ('Legs A', 'Barbell Squats', 'Quads, glutes', 3, 12, 15),
  ('Legs A', 'Hamstring Curls', 'Hamstrings', 3, 12, 15),
  ('Legs A', 'Lunges', 'Quads, glutes', 3, 12, 15),
  ('Legs A', 'Cable Lateral Raise', 'Side delts', 3, 12, 15),
  ('Legs A', 'Reverse Crunches', 'Abs', 3, 12, 15),
  ('Push B', 'Barbell Flat Bench Press', 'Chest', 3, 12, 15),
  ('Push B', 'Barbell Incline Bench Press', 'Upper chest', 3, 12, 15),
  ('Push B', 'Low-to-High Cable Fly', 'Upper chest', 3, 12, 15),
  ('Push B', 'Shoulder Press', 'Front and side delts', 3, 12, 15),
  ('Push B', 'Overhead Triceps Extension', 'Triceps', 3, 12, 15),
  ('Push B', 'Single-Dumbbell Front Raise', 'Front delts', 3, 12, 15),
  ('Pull B', 'Deadlifts', 'Glutes, hamstrings, back', 3, 12, 15),
  ('Pull B', 'Pull-Ups', 'Lats', 3, 12, 15),
  ('Pull B', 'Close-Grip Lat Pulldown', 'Lats', 3, 12, 15),
  ('Pull B', 'Seated Cable Rows', 'Mid back', 3, 12, 15),
  ('Pull B', 'Cable Reverse-Grip Curl', 'Biceps, forearms', 3, 12, 15),
  ('Pull B', 'Rear-Delt Machine Fly', 'Rear delts', 3, 12, 15),
  ('Pull B', 'Hanging Knee Raises', 'Abs', 3, 12, 15),
  ('Legs B', 'Leg Press', 'Quads, glutes', 3, 12, 15),
  ('Legs B', 'Leg Extensions', 'Quads', 3, 12, 15),
  ('Legs B', 'Seated Hamstring Curl', 'Hamstrings', 3, 12, 15),
  ('Legs B', 'Standing Calf Raise', 'Calves', 3, 12, 15),
  ('Legs B', 'Dead Bug', 'Core', 3, 12, 15),
  ('Legs B', 'Side-Lying Crunch', 'Obliques', 3, 12, 15)
on conflict (name) do update
  set training_day = excluded.training_day,
      muscle = excluded.muscle,
      target_sets = excluded.target_sets,
      min_reps = excluded.min_reps,
      max_reps = excluded.max_reps;

-- Fitness profiles and weekly leaderboard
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
