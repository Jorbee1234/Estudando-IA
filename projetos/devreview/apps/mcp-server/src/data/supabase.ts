import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error(
    "SUPABASE_URL e SUPABASE_SERVICE_KEY precisam estar definidas (apps/mcp-server/.env)",
  );
}

export const supabase = createClient(supabaseUrl, supabaseKey);

/**
 * Chamado quando uma consulta volta vazia. Distingue "time inexistente / sem
 * acesso (RLS)" de "time existe, mas nada bate com os filtros", para o `[]` de
 * sucesso não esconder um problema de permissão.
 */
export async function explainEmptyResult(teamId: string): Promise<string> {
  const { data, error } = await supabase
    .from("teams")
    .select("id")
    .eq("id", teamId)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to verify team ${teamId}: ${error.message}`);
  }
  if (!data) {
    return `Team ${teamId} not found or not readable by this key (check team_id, GRANTs and RLS policies).`;
  }
  return "Team exists, but no records match the given filters.";
}
