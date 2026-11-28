# Voll.Med — AppSec

Clínica médica (API Node.js/TypeScript + painel React) do curso de Segurança de Aplicações da Alura, usada aqui como estudo de **falhas de segurança típicas de Node.js** e de como corrigi-las com apoio de IA.

- `Backend/3361-Curso-4-AppSec`: Express, TypeORM (SQLite/MySQL), Redis, JWT, Jest
- `Frontend/vollmedclient`: React (CRA), TypeScript, MobX, MUI, Recharts

## Falhas encontradas e correções

| Falha | Onde estava | Correção |
| --- | --- | --- |
| **BOLA** (acesso a objeto de outro usuário) | `/paciente/:id`, `/consulta`, `/clinica/:id`, `/especialista/:id` sem checagem de dono | Middleware `verificaProprietario` + checagem de propriedade nos controllers |
| **Exposição de dados sensíveis** | `SELECT *` devolvia hash de senha e CPF; listagens públicas; `POST` devolvia a senha | Colunas explícitas, respostas sem `senha`/`cpf`/`historico`, rotas protegidas |
| **Mass Assignment** | `PUT`/`POST` aceitavam `estaAtivo`, `cpf`, `imagem`... do corpo | Lista de campos permitidos (`pacienteDTO.ts`), rejeição com 400 e log `[SECURITY]` |
| JWT assinado e verificado com segredos diferentes | `tokens.ts` | Padronizado em `SECRET_JWT` |
| E-mail duplicado entre contas | Cadastro de clínica/especialista/paciente | 409 se o e-mail já existe |

Teste automatizado: `Backend/.../src/test/routes/pacienteMassAssignment.test.ts`.

## Pendências conhecidas

- A senha é criptografada com **AES (reversível)**; o correto é hash com bcrypt/argon2.
- `DELETE /paciente/:id` apaga o registro em vez de inativar.
- `tmp/` (uploads) é servida publicamente por `express.static`.
- O dashboard é só para clínicas; paciente e especialista só existem na API.

## Como rodar

Pré-requisitos: Node 18+, Redis (ex.: `docker run -d -p 6379:6379 redis:7-alpine`).

```bash
# Back-end
cd Backend/3361-Curso-4-AppSec
cp .env.example .env        # preencha os segredos
npm install
npx tsc && node ./build/server.js      # http://localhost:8080

# Testes
npx jest -c jest.config.cjs

# Front-end (outro terminal)
cd Frontend/vollmedclient
npm install
npm start                               # http://localhost:3000
```

O front lê a URL da API em `REACT_APP_API_URL` (`.env.development`).
