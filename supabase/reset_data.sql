-- =============================================================================
-- COMPLETE DATABASE CLEAN (Mizan)
-- Run in Supabase Dashboard → SQL Editor → New query → Run
--
-- This removes:
--   • All habits, logs, and points
--   • All auth users (you must register / sign in again)
--
-- Does NOT drop tables, RLS, or schema. After this, sign up fresh in the app.
-- =============================================================================

-- 1) App tables (CASCADE handles foreign keys between them)
truncate table public.point_events, public.habit_logs, public.habits
  restart identity
  cascade;

-- 2) All accounts (sessions, identities removed via cascade on auth.users)
delete from auth.users;

-- =============================================================================
-- Optional: only clear app data, keep logins (comment out step 2 above)
-- =============================================================================

-- truncate table public.point_events, public.habit_logs, public.habits
--   restart identity cascade;

-- =============================================================================
-- Optional: one user only (replace UUID from Authentication → Users)
-- =============================================================================

-- delete from public.point_events where user_id = 'YOUR-USER-UUID';
-- delete from public.habit_logs where user_id = 'YOUR-USER-UUID';
-- delete from public.habits where user_id = 'YOUR-USER-UUID';
-- delete from auth.users where id = 'YOUR-USER-UUID';
