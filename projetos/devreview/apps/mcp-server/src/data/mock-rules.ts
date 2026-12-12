import type { ReviewRule } from "../types.js";

/** ID fixo do time demo (seed em `supabase/seed.sql`). */
export const TEAM_ID = "11111111-1111-1111-1111-111111111111";

const CREATED_AT = "2026-01-01T00:00:00Z";

/**
 * Regras mockadas — cópia fiel de `supabase/seed.sql`, na mesma ordem.
 * Substituídas pela consulta real ao Supabase no Módulo 4.
 */
export const mockRules: ReviewRule[] = [
  {
    id: "00000000-0000-0000-0000-000000000001",
    team_id: TEAM_ID,
    category: "security",
    severity: "error",
    active: true,
    rule: "Nunca expor chaves de API ou tokens em código-fonte",
    created_at: CREATED_AT,
  },
  {
    id: "00000000-0000-0000-0000-000000000002",
    team_id: TEAM_ID,
    category: "architecture",
    severity: "error",
    active: true,
    rule: "Separar lógica de negócio da camada de apresentação",
    created_at: CREATED_AT,
  },
  {
    id: "00000000-0000-0000-0000-000000000003",
    team_id: TEAM_ID,
    category: "performance",
    severity: "warning",
    active: true,
    rule: "Evitar renderizações desnecessárias em componentes React",
    created_at: CREATED_AT,
  },
  {
    id: "00000000-0000-0000-0000-000000000004",
    team_id: TEAM_ID,
    category: "style",
    severity: "warning",
    active: true,
    rule: "Usar nomenclatura camelCase para variáveis e funções",
    created_at: CREATED_AT,
  },
  {
    id: "00000000-0000-0000-0000-000000000005",
    team_id: TEAM_ID,
    category: "architecture",
    severity: "warning",
    active: false,
    rule: "Evitar dependências circulares entre módulos",
    created_at: CREATED_AT,
  },
  {
    id: "00000000-0000-0000-0000-000000000006",
    team_id: TEAM_ID,
    category: "style",
    severity: "info",
    active: true,
    rule: "Documentar funções públicas com JSDoc",
    created_at: CREATED_AT,
  },
  {
    id: "00000000-0000-0000-0000-000000000007",
    team_id: TEAM_ID,
    category: "performance",
    severity: "info",
    active: true,
    rule: "Utilizar lazy loading para rotas secundárias",
    created_at: CREATED_AT,
  },
  {
    id: "00000000-0000-0000-0000-000000000008",
    team_id: TEAM_ID,
    category: "security",
    severity: "warning",
    active: true,
    rule: "Validar e sanitizar todos os inputs do usuário",
    created_at: CREATED_AT,
  },
];
