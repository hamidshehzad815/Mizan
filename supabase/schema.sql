-- Mizan (Supabase/Postgres) schema + RLS
-- Run in Supabase SQL editor.

-- Extensions
create extension if not exists "pgcrypto";

-- =========
-- Tables
-- =========

-- Habit definitions (user-created)
create table if not exists public.habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  name text not null,
  category text not null, -- 'deen' | 'health' | 'mindset'
  type text not null,     -- 'do' | 'dont'
  is_timed boolean default false, -- only for 'do' habits
  goal_seconds int,
  is_active boolean default true,
  created_at timestamptz default now()
);

-- Daily habit logs
create table if not exists public.habit_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  habit_id uuid references public.habits not null,
  date date not null default current_date,
  completed boolean default false,
  seconds_done int,
  created_at timestamptz default now(),
  unique (user_id, habit_id, date)
);

-- Points log (for gamification)
create table if not exists public.point_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  habit_id uuid references public.habits,
  points int not null,
  reason text,
  date date default current_date,
  created_at timestamptz default now()
);

-- =========
-- Basic constraints (lightweight; adjust as needed)
-- =========

alter table public.habits
  drop constraint if exists habits_category_check,
  add constraint habits_category_check check (category in ('deen', 'health', 'mindset'));

alter table public.habits
  drop constraint if exists habits_type_check,
  add constraint habits_type_check check (type in ('do', 'dont'));

alter table public.habits
  drop constraint if exists habits_goal_seconds_check,
  add constraint habits_goal_seconds_check check (goal_seconds is null or goal_seconds >= 0);

alter table public.habit_logs
  drop constraint if exists habit_logs_seconds_done_check,
  add constraint habit_logs_seconds_done_check check (seconds_done is null or seconds_done >= 0);

-- =========
-- Indexes
-- =========

create index if not exists habits_user_active_idx
  on public.habits (user_id, is_active);

create index if not exists habit_logs_user_date_idx
  on public.habit_logs (user_id, date);

create index if not exists habit_logs_habit_date_idx
  on public.habit_logs (habit_id, date);

create index if not exists point_events_user_date_idx
  on public.point_events (user_id, date);

-- =========
-- RLS
-- =========

alter table public.habits enable row level security;
alter table public.habit_logs enable row level security;
alter table public.point_events enable row level security;

-- habits policies
drop policy if exists "habits_select_own" on public.habits;
create policy "habits_select_own"
on public.habits
for select
to authenticated
using (auth.uid() = user_id);

drop policy if exists "habits_insert_own" on public.habits;
create policy "habits_insert_own"
on public.habits
for insert
to authenticated
with check (auth.uid() = user_id);

drop policy if exists "habits_update_own" on public.habits;
create policy "habits_update_own"
on public.habits
for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "habits_delete_own" on public.habits;
create policy "habits_delete_own"
on public.habits
for delete
to authenticated
using (auth.uid() = user_id);

-- habit_logs policies
drop policy if exists "habit_logs_select_own" on public.habit_logs;
create policy "habit_logs_select_own"
on public.habit_logs
for select
to authenticated
using (auth.uid() = user_id);

drop policy if exists "habit_logs_insert_own" on public.habit_logs;
create policy "habit_logs_insert_own"
on public.habit_logs
for insert
to authenticated
with check (auth.uid() = user_id);

drop policy if exists "habit_logs_update_own" on public.habit_logs;
create policy "habit_logs_update_own"
on public.habit_logs
for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "habit_logs_delete_own" on public.habit_logs;
create policy "habit_logs_delete_own"
on public.habit_logs
for delete
to authenticated
using (auth.uid() = user_id);

-- point_events policies
drop policy if exists "point_events_select_own" on public.point_events;
create policy "point_events_select_own"
on public.point_events
for select
to authenticated
using (auth.uid() = user_id);

drop policy if exists "point_events_insert_own" on public.point_events;
create policy "point_events_insert_own"
on public.point_events
for insert
to authenticated
with check (auth.uid() = user_id);

drop policy if exists "point_events_update_own" on public.point_events;
create policy "point_events_update_own"
on public.point_events
for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "point_events_delete_own" on public.point_events;
create policy "point_events_delete_own"
on public.point_events
for delete
to authenticated
using (auth.uid() = user_id);

