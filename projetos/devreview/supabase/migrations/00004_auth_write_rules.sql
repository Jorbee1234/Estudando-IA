-- Escrita em review_rules so para usuarios logados que sao membros do time.
-- "authenticated" nao basta: o Supabase permite auto-cadastro por padrao.
create table public.team_members (
  user_id uuid not null references auth.users(id) on delete cascade,
  team_id uuid not null references public.teams(id) on delete cascade,
  created_at timestamptz default now(),
  primary key (user_id, team_id)
);

alter table public.team_members enable row level security;

revoke all on public.team_members from anon, authenticated;
grant select on public.team_members to authenticated;

create policy "ver os proprios vinculos" on public.team_members
  for select to authenticated
  using (user_id = (select auth.uid()));

grant insert, update, delete on public.review_rules to authenticated;

create policy "membros criam regras" on public.review_rules
  for insert to authenticated
  with check (exists (
    select 1 from public.team_members m
    where m.team_id = review_rules.team_id and m.user_id = (select auth.uid())
  ));

create policy "membros editam regras" on public.review_rules
  for update to authenticated
  using (exists (
    select 1 from public.team_members m
    where m.team_id = review_rules.team_id and m.user_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.team_members m
    where m.team_id = review_rules.team_id and m.user_id = (select auth.uid())
  ));

create policy "membros excluem regras" on public.review_rules
  for delete to authenticated
  using (exists (
    select 1 from public.team_members m
    where m.team_id = review_rules.team_id and m.user_id = (select auth.uid())
  ));

-- TRUNCATE ignora RLS; nada disso e usado pelo app.
revoke truncate, references, trigger
  on public.teams, public.review_rules, public.review_history, public.adrs
  from anon, authenticated;
