-- One row per learner holding their synced progress (the same shape as the app's local profile).
create table public.progress (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  constraint progress_data_size check (pg_column_size(data) < 1000000)
);
comment on table public.progress is 'Little English Wins: each learner''s synced progress, bookmarks, diary and settings.';

alter table public.progress enable row level security;

-- Learners can only see and change their own row.
create policy "Learners read their own progress" on public.progress
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Learners add their own progress" on public.progress
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Learners update their own progress" on public.progress
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Learners delete their own progress" on public.progress
  for delete to authenticated using ((select auth.uid()) = user_id);

revoke all on public.progress from anon;
grant select, insert, update, delete on public.progress to authenticated;

-- Lets a signed-in learner delete their own account; their progress row goes with it (on delete cascade).
create function public.delete_my_account()
returns void
language sql
security definer
set search_path = ''
as $$
  delete from auth.users where id = (select auth.uid());
$$;
revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
