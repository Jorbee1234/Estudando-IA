// Tipos de domínio — espelho de apps/web/src/types/index.ts
// (tabela review_rules em supabase/migrations/00001_init_schema.sql).

export type RuleSeverity = "error" | "warning" | "info";

export type RuleCategory = "style" | "architecture" | "security" | "performance";

export interface ReviewRule {
  id: string;
  team_id: string;
  category: RuleCategory;
  rule: string;
  severity: RuleSeverity;
  active: boolean;
  created_at: string;
}
