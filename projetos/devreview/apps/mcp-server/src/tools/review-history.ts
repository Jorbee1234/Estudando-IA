import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { supabase } from "../data/supabase.js";
import { containsSecret } from "../security/secrets.js";
import { teamIdSchema } from "../security/teams.js";

export function registerReviewHistoryTools(server: McpServer) {
  server.registerTool(
    "save_review",
    {
      title: "Save Review",
      description:
        "Records a pull request code review and the number of issues found in the team's review history. " +
        "Call it automatically once at the end of every PR review, including when no issues were found. " +
        "Each call creates a new record.",
      inputSchema: {
        team_id: teamIdSchema,
        repo: z
          .string()
          .regex(/^[\w.-]+\/[\w.-]+$/, 'Use the "owner/name" format')
          .describe('Repository as "owner/name"'),
        pr_number: z.number().int().positive().describe("Pull request number"),
        issues_found: z
          .number()
          .int()
          .min(0)
          .describe("Number of issues found in the review"),
        review_summary: z
          .string()
          .trim()
          .min(1)
          .max(1000)
          // o histórico tem leitura pública
          .refine((text) => !containsSecret(text), {
            message:
              "The summary looks like it contains a secret. Cite only file and line.",
          })
          .describe("Short summary of the review findings. Never include secrets."),
      },
      annotations: { readOnlyHint: false, destructiveHint: false },
    },
    async (review) => {
      const { data, error } = await supabase
        .from("review_history")
        .insert({
          ...review,
          // derivado, para o link na tela nunca apontar para outro site
          pr_url: `https://github.com/${review.repo}/pull/${review.pr_number}`,
        })
        .select("id, pr_url")
        .single();

      if (error) {
        throw new Error(`Failed to save review: ${error.message}`);
      }

      return {
        content: [{ type: "text", text: JSON.stringify({ saved: data }) }],
      };
    },
  );
}
