-- Leitura para o app (anon + authenticated) e RLS ligado com politicas de SELECT.
-- Escrita pelo anon continua bloqueada.
grant select on public.teams, public.review_rules, public.review_history, public.adrs to anon, authenticated;

alter table public.teams enable row level security;
alter table public.review_rules enable row level security;
alter table public.review_history enable row level security;
alter table public.adrs enable row level security;

create policy "leitura publica" on public.teams for select to anon, authenticated using (true);
create policy "leitura publica" on public.review_rules for select to anon, authenticated using (true);
create policy "leitura publica" on public.review_history for select to anon, authenticated using (true);
create policy "leitura publica" on public.adrs for select to anon, authenticated using (true);
