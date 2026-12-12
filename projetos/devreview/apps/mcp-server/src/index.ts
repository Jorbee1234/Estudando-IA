import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { registerReviewRulesTools } from './tools/review-rules.js';
import { registerAdrTools } from './tools/adrs.js';
import { registerMetricsTools } from './tools/metrics.js';
import { registerReviewHistoryTools } from './tools/review-history.js';
import { registerReviewPrompt } from './prompts/review-pr.js';
import { SECURITY_GUIDELINES } from './security/guidelines.js';

const server = new McpServer(
	{ name: 'devreview-mcp', version: '1.0.0' },
	{ instructions: SECURITY_GUIDELINES },
);

registerReviewRulesTools(server);
registerAdrTools(server);
registerMetricsTools(server);
registerReviewHistoryTools(server);
registerReviewPrompt(server);

const transport = new StdioServerTransport();
await server.connect(transport);