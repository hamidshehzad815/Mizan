-- Add habit ordering support

alter table public.habits
  add column if not exists sort_order int;

create index if not exists habits_user_sort_order_idx
  on public.habits (user_id, sort_order);

