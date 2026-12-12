import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { explainEmptyResult, supabase } from '../data/supabase.js';
import { teamIdSchema } from '../security/teams.js';
import { truncate, untrustedResult } from '../security/untrusted.js';

export function registerReviewRulesTools(server: McpServer) {
	server.registerTool(
		'get_team_review_rules',
		{
			title: 'Get Team Review Rules',
			description:
				'Retrieves active code review rules for a team, grouped by category. ' +
				"Use when reviewing a PR to know the team's coding standards.",
			inputSchema: {
				team_id: teamIdSchema,
				category: z
					.enum(['style', 'architecture', 'security', 'performance'])
					.optional()
					.describe('Filter by category. Omit to get all categories.'),
			},
		},
		async ({ team_id, category }) => {
			let query = supabase
				.from('review_rules')
				.select('category, rule, severity')
				.eq('team_id', team_id)
				.eq('active', true)
				.order('severity')
				.limit(200);

			if (category) query = query.eq('category', category);

			const { data, error } = await query;
			if (error) {
				throw new Error(`Failed to fetch review rules: ${error.message}`);
			}

			const hint = data.length === 0 ? await explainEmptyResult(team_id) : undefined;

			const rules = data.map((r) => ({ ...r, rule: truncate(r.rule, 500) }));

			return untrustedResult({ rules, count: rules.length, ...(hint && { hint }) });
		},
	);
}