import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { explainEmptyResult, supabase } from "../data/supabase.js";
import { teamIdSchema } from "../security/teams.js";
import { truncate, untrustedResult } from "../security/untrusted.js";

export function registerAdrTools(server: McpServer) {
  server.registerTool(
    "search_team_adrs",
    {
      title: "Search Team ADRs",
      description:
        "Searches accepted Architecture Decision Records by keyword. " +
        "Use when a PR touches architectural concerns (state management, auth, caching, etc.).",
      inputSchema: {
        team_id: teamIdSchema,
        keyword: z
          .string()
          .min(2)
          .max(100)
          .describe(
            'Search term matched against ADR title and decision (e.g., "redux", "cache", "auth")',
          ),
      },
    },
    async ({ team_id, keyword }) => {
      // vírgula, parênteses, aspas e curingas mudariam o filtro do PostgREST
      const term = keyword.replace(/[^\p{L}\p{N} _.-]/gu, " ").trim();
      if (term.length < 2) {
        throw new Error("Keyword needs at least 2 letters or numbers.");
      }

      const { data, error } = await supabase
        .from("adrs")
        .select("title, decision, status")
        .eq("team_id", team_id)
        .eq("status", "accepted")
        .or(`title.ilike."%${term}%",decision.ilike."%${term}%"`)
        .limit(20);

      if (error) {
        throw new Error(`Failed to search ADRs: ${error.message}`);
      }

      const hint =
        !data || data.length === 0 ? await explainEmptyResult(team_id) : undefined;

      const adrs = (data ?? []).map((adr) => ({
        ...adr,
        title: truncate(adr.title, 200),
        decision: truncate(adr.decision, 2000),
      }));

      return untrustedResult({ adrs, count: adrs.length, ...(hint && { hint }) });
    },
  );
}
