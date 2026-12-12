import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { mockRules } from "../data/mock-rules.js";

const inputSchema = {
  team_id: z
    .string()
    .uuid()
    .describe("UUID do time (tabela teams)."),
  category: z
    .enum(["style", "architecture", "security", "performance"])
    .optional()
    .describe("Filtra pela categoria. Omita para todas as categorias."),
  severity: z
    .enum(["error", "warning", "info"])
    .optional()
    .describe(
      "Filtra pela severidade. error = deve corrigir, warning = deveria corrigir, info = desejável. Omita para todas."
    ),
  limit: z
    .number()
    .int()
    .min(1)
    .max(50)
    .default(20)
    .describe("Máximo de regras retornadas (1-50, padrão 20)."),
};

export function registerGetTeamReviewRules(server: McpServer): void {
  server.registerTool(
    "get_team_review_rules",
    {
      title: "Buscar regras de review do time",
      description:
        "Busca as regras de code review ATIVAS de um time. " +
        "Use ao revisar um PR para saber quais padrões o time exige. " +
        "Retorna as regras agrupadas por categoria. Dados mockados.",
      inputSchema,
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ team_id, category, severity, limit }) => {
      const rules = mockRules
        .filter(
          (r) =>
            r.team_id === team_id &&
            r.active &&
            (!category || r.category === category) &&
            (!severity || r.severity === severity)
        )
        .slice(0, limit);

      console.error(
        `[devreview-mcp] get_team_review_rules ${JSON.stringify({ team_id, category, severity, limit })} -> ${rules.length} regra(s)`
      );

      if (rules.length === 0) {
        return {
          content: [
            { type: "text", text: "Nenhuma regra encontrada para os filtros informados." },
          ],
        };
      }

      const by_category: Record<string, typeof rules> = {};
      for (const rule of rules) {
        (by_category[rule.category] ??= []).push(rule);
      }

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({ team_id, count: rules.length, by_category }, null, 2),
          },
        ],
      };
    }
  );
}
