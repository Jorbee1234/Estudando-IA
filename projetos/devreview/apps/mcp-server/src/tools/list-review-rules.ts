import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { mockRules, TEAM_ID } from "../data/mock-rules.js";

const inputSchema = {
  category: z
    .enum(["style", "architecture", "security", "performance"])
    .optional()
    .describe("Filtra pela categoria da regra."),
  severity: z
    .enum(["error", "warning", "info"])
    .optional()
    .describe("Filtra pela severidade da regra."),
  active_only: z
    .boolean()
    .optional()
    .describe("Quando true (padrão), retorna apenas regras ativas."),
};

export function registerListReviewRules(server: McpServer): void {
  server.registerTool(
    "list_review_rules",
    {
      title: "Listar regras de review",
      description:
        "Lista as regras de code review do time, com filtros opcionais por categoria, severidade e status. Dados mockados (Módulo 1).",
      inputSchema,
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async (args) => {
      const { category, severity, active_only = true } = args;

      const rules = mockRules.filter(
        (r) =>
          (!category || r.category === category) &&
          (!severity || r.severity === severity) &&
          (!active_only || r.active)
      );

      console.error(
        `[devreview-mcp] list_review_rules ${JSON.stringify(args)} -> ${rules.length} regra(s)`
      );

      if (rules.length === 0) {
        return {
          content: [
            { type: "text", text: "Nenhuma regra encontrada para os filtros informados." },
          ],
        };
      }

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({ team_id: TEAM_ID, count: rules.length, rules }, null, 2),
          },
        ],
      };
    }
  );
}
