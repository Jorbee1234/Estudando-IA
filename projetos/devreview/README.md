# DevReview

Ferramenta de code review assistida por IA — projeto base do Curso 5: MCP, Conectando o Agent ao Mundo Real.

## Stack

- **Frontend:** React 18, TypeScript, Vite, TailwindCSS, shadcn/ui, Redux Toolkit
- **Backend (construído durante o curso):** Node.js, @modelcontextprotocol/sdk, Zod
- **Banco de dados:** Supabase (PostgreSQL)

## Pré-requisitos

- Node.js 20+
- npm 10+
- Supabase CLI (`npm install -g supabase`)

## Como rodar

```bash
# 1. Instalar dependências
npm install

# 2. Iniciar o Supabase local
npx supabase start

# 3. Aplicar migrations e seed data
npx supabase db reset

# 4. Copiar variáveis de ambiente
cp apps/web/.env.example apps/web/.env

# 5. Iniciar o frontend
npm run dev
```

O app abre em `http://localhost:5173`.
O Supabase Studio fica em `http://localhost:54323`.

## Login e permissão de escrita

A leitura é pública. Criar, editar, inativar e reativar regras exige login com um usuário que seja membro do time (migration `00004_auth_write_rules.sql`). O mesmo vale para criar, editar, depreciar e reativar ADRs (`00006_auth_write_adrs.sql`). Nada é apagado: regras são inativadas e ADRs são depreciadas.

1. No painel do Supabase, em **Authentication → Users → Add user**, crie o usuário com **Auto Confirm User**.
2. No SQL Editor, vincule o usuário ao time demo:

   ```sql
   insert into public.team_members (user_id, team_id)
   select id, '11111111-1111-1111-1111-111111111111'
   from auth.users where email = 'voce@exemplo.com';
   ```

3. Recomendado: desligue **Allow new users to sign up** nas configurações de Authentication.

O `db reset` apaga os usuários locais; repita os passos depois dele.

## Revisar um PR pelo MCP

Com o MCP server compilado (`npm run mcp:build`) e o `devreview` conectado (veja `.mcp.json`), use o prompt `review_pr`. No Claude Code:

```
/mcp__devreview__review_pr dono/repositorio 123
```

O agente busca as regras e ADRs do time, analisa o diff, grava o resultado com a tool `save_review` (migration `00005`) e publica um review no PR com comentários nas linhas a alterar, pelo MCP do GitHub. Com problema de severidade `error` o PR é rejeitado (request changes); sem `error`, é aprovado. Se houver tentativa de injeção, ou se o GitHub não permitir (como no PR da própria conta), vai como comentário. O review aparece na página **Histórico** após recarregar.

## Times

A tela **Times** cria e renomeia times e gerencia os membros por email (`00007_team_management.sql`). O usuário precisa existir no Supabase antes de ser adicionado. O time ativo é escolhido no menu lateral. Times não são apagados, e qualquer membro pode gerenciar o time.

O SQL manual acima só é necessário para o primeiro usuário. A leitura dos dados continua pública: um time não fica escondido dos outros.

## Segurança do MCP server

- O server envia ao model regras para tratar resultados de tools e diffs como dados não confiáveis (`src/security/guidelines.ts`). Isso reduz o risco de prompt injection, mas não o elimina.
- Só os times listados em `DEVREVIEW_ALLOWED_TEAM_IDS` (`apps/mcp-server/.env`) são acessíveis. Vazio = só o time demo.
- `save_review` recusa resumos com formato de credencial e monta o link do PR a partir do repositório e do número.
- O MCP do Supabase fica em `read_only`; rode migrations pelo SQL Editor.
- Mantenha a aprovação manual do `save_review` e das tools de escrita de outros servers.

## Estrutura

```
devreview/
├── apps/
│   ├── web/          # Frontend React
│   └── mcp-server/   # MCP Server (construído durante o curso)
├── supabase/         # Configuração, migrations e seed data
└── docs/             # Documentação do curso (gitignored)
```
