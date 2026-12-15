-- Выполните один раз: Supabase → SQL Editor → Run
create table if not exists public.vaults(
  user_id uuid primary key references auth.users(id) on delete cascade,
  salt text not null, iv text not null, ct text not null, ts bigint not null default 0);
alter table public.vaults enable row level security;
drop policy if exists "own vault" on public.vaults;
create policy "own vault" on public.vaults for all to authenticated
  using (auth.uid()=user_id) with check (auth.uid()=user_id);
