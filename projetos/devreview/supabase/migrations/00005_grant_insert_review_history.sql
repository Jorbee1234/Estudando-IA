-- O MCP server (service_role) grava o resultado dos reviews.
-- O web continua apenas lendo.
grant insert on public.review_history to service_role;
