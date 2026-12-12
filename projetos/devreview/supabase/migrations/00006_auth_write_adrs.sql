-- Membros do time criam e editam ADRs. Nada e apagado: ADR sai de uso como 'deprecated'.
grant insert, update on public.adrs to authenticated;

create policy "membros criam adrs" on public.adrs
  for insert to authenticated
  with check (exists (
    select 1 from public.team_members m
    where m.team_id = adrs.team_id and m.user_id = (select auth.uid())
  ));

create policy "membros editam adrs" on public.adrs
  for update to authenticated
  using (exists (
    select 1 from public.team_members m
    where m.team_id = adrs.team_id and m.user_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.team_members m
    where m.team_id = adrs.team_id and m.user_id = (select auth.uid())
  ));

-- Regras tambem nao sao apagadas, so inativadas.
revoke delete on public.review_rules from authenticated;
drop policy "membros excluem regras" on public.review_rules;
