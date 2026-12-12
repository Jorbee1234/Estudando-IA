import { z } from "zod";

/** Time demo (seed em `supabase/seed.sql`). */
export const DEFAULT_TEAM_ID = "11111111-1111-1111-1111-111111111111";

// A chave service_role ignora a RLS: sem esta lista o server alcança todos os times.
const allowed = new Set(
  (process.env.DEVREVIEW_ALLOWED_TEAM_IDS || DEFAULT_TEAM_ID)
    .split(",")
    .map((id) => id.trim().toLowerCase())
    .filter(Boolean),
);

export const teamIdSchema = z
  .string()
  .uuid()
  .refine((id) => allowed.has(id.toLowerCase()), {
    message:
      "Team not allowed. Add its ID to DEVREVIEW_ALLOWED_TEAM_IDS in apps/mcp-server/.env",
  })
  .describe("UUID of the team (from the teams table)");
