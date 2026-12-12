# DevReview

Ferramenta de **code review assistido por IA**: um painel web onde o time cadastra regras de review e decisões de arquitetura (ADRs), e um MCP server que entrega esse contexto ao agente para revisar pull requests. Partiu do projeto-base do curso de MCP da Alura.

- `apps/web`: React 18, TypeScript, Vite, TailwindCSS, shadcn/ui, Redux Toolkit
- `apps/mcp-server`: Node.js, `@modelcontextprotocol/sdk`, Zod
- `supabase`: PostgreSQL, Auth, RLS (migrations e dados de exemplo)

## O que dá para fazer

| Área | Funcionalidades |
| --- | --- |
| **Regras de review** | Criar, editar, inativar e reativar, com categoria e severidade |
| **ADRs** | Criar, editar, depreciar e reativar |
| **Times** | Criar, renomear, gerenciar membros por email e escolher o time ativo |
| **Histórico** | Reviews registrados pelo agente, com total de problemas e resumo |
| **MCP: tools** | `get_team_review_rules`, `search_team_adrs`, `save_review` |
| **MCP: prompt** | `review_pr`: revisa o PR, salva no histórico, comenta nas linhas e aprova ou rejeita |

No `review_pr`, um problema de severidade `error` rejeita o PR; sem `error`, ele é aprovado. Com tentativa de prompt injection, análise incompleta ou falta de permissão no GitHub, o resultado vai apenas como comentário.

## Segurança

| Risco | Proteção |
| --- | --- |
| Escrita por quem não é do time | Login obrigatório, RLS por membro e nada é apagado |
| Prompt injection em diffs, regras e ADRs | Instruções do server e dados marcados como não confiáveis |
| `service_role` alcançar qualquer time | Lista `DEVREVIEW_ALLOWED_TEAM_IDS` |
| Segredo gravado no histórico | `save_review` recusa formatos comuns de credencial |
| Entradas maliciosas | Validação com Zod e busca de ADRs sanitizada |

Essas proteções reduzem o risco, mas não o eliminam: mantenha a aprovação manual das ações de escrita do agente e não use a aprovação automática como única exigência para o merge.

## Pendências conhecidas

- A leitura é **pública**: os dados de um time não ficam escondidos dos outros.
- Não há papéis: qualquer membro gerencia o time.
- Não há testes automatizados.
- O `review_pr` ainda não foi exercitado de ponta a ponta em um PR real.
- `tools/` tem versões antigas com dados mockados que não são mais registradas.
- O `supabase/config.toml` usa a seção `inbucket`, recusada por versões novas do Supabase CLI.

## Como rodar

Pré-requisitos: Node 20+ (o MCP Inspector exige 22.23+) e um projeto no [Supabase](https://supabase.com).

**1. Banco.** No SQL Editor, rode os arquivos de `supabase/migrations/` em ordem e depois `supabase/seed.sql`. Em **Authentication**, crie um usuário (com *Auto Confirm*), desligue o cadastro público e vincule o usuário ao time de exemplo:

```sql
insert into public.team_members (user_id, team_id)
select id, '11111111-1111-1111-1111-111111111111'
from auth.users where email = 'voce@exemplo.com';
```

**2. Painel web.**

```bash
npm install
cp apps/web/.env.example apps/web/.env   # URL do projeto e chave publishable
npm run dev                              # http://localhost:5173
```

**3. MCP server.**

```bash
cp apps/mcp-server/.env.example apps/mcp-server/.env   # URL e service_role key
npm run mcp:build
npm run mcp:inspector                                  # explorar as tools
```

Para usar no Claude Code, crie um `.mcp.json` na raiz do projeto:

```json
{
  "mcpServers": {
    "devreview": {
      "type": "stdio",
      "command": "node",
      "args": ["--env-file=apps/mcp-server/.env", "apps/mcp-server/build/index.js"]
    }
  }
}
```

Depois rode `/mcp__devreview__review_pr dono/repositorio 123`. O comentário e o veredito no PR precisam do MCP do GitHub configurado.

A `service_role key` ignora a RLS: ela fica só no `.env` do MCP server, nunca no web nem no git.
