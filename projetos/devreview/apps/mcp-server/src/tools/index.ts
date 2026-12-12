import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { registerListReviewRules } from "./list-review-rules.js";
import { registerGetTeamReviewRules } from "./get-team-review-rules.js";
import { registerAdrTools } from "./adrs.js";
import { registerMetricsTools } from "./metrics.js";

/** Registra todas as tools do servidor. Novas tools entram aqui. */
export function registerAllTools(server: McpServer): void {
  registerListReviewRules(server);
  registerGetTeamReviewRules(server);
  registerAdrTools(server); // vazio por enquanto
  registerMetricsTools(server); // vazio por enquanto
}
