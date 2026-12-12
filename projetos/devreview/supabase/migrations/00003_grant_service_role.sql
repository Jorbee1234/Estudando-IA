-- O service_role ignora RLS, mas ainda precisa de GRANT na tabela.
-- Sem isso o MCP server recebe "permission denied".
grant select on public.teams, public.review_rules, public.review_history, public.adrs to service_role;
