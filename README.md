# Quiz Claude Code — Verdadeiro ou Falso

Quiz gratuito, em português, para testar e aprender sobre o **Claude Code**. São afirmações de
verdadeiro ou falso em três níveis (Iniciante, Intermediário e Avançado). Cada resposta vem com uma
explicação e um link para a documentação oficial.

> Projeto não oficial, sem afiliação com a Anthropic.

## Como funciona

- **10 perguntas por partida**, sorteadas entre as ativas do nível.
- **Nota ≥ 70%** libera o próximo nível de forma permanente. A melhor nota fica salva no navegador.
- **Cronômetro** de 20s (normal), 40s (estendido) ou desligado. Todos os modos valem igualmente.
- Atalhos de teclado: **V** (verdadeiro), **F** (falso) e **Enter** (próxima).
- Tema claro, escuro ou do sistema; acessível (WCAG 2.1 AA) e responsivo.
- Funciona por completo **sem o Supabase**: usa as perguntas embutidas e guarda as partidas numa fila
  offline, enviada quando a conexão volta.
- Nenhum dado pessoal é coletado. Os resultados são gravados com um ID anônimo.

## Stack

React 19 + TypeScript + Vite, Tailwind CSS v4, React Router, Zod, Supabase (Postgres + login anônimo

- RLS), Vitest + Testing Library, Playwright + axe, ESLint + Prettier. Hospedagem na Vercel.

## Rodando localmente

Requer **Node 22+**.

```powershell
npm install
copy .env.example .env.local   # preencha as chaves (veja abaixo)
npm run content:validate
npm run dev                    # http://localhost:5173
```

Sem as variáveis do Supabase o app roda normalmente, só com as perguntas embutidas.

### Variáveis de ambiente

| Variável                    | Onde usar             | O que é                                                            |
| --------------------------- | --------------------- | ------------------------------------------------------------------ |
| `VITE_SUPABASE_URL`         | `.env.local` e Vercel | URL do projeto (Project Settings → API)                            |
| `VITE_SUPABASE_ANON_KEY`    | `.env.local` e Vercel | Chave **pública** (`anon` ou `publishable`)                        |
| `VITE_SITE_URL`             | `.env.local` e Vercel | URL pública do site (canonical, Open Graph, sitemap, compartilhar) |
| `SUPABASE_URL`              | só `.env.local`       | Mesma URL, usada pelo seed                                         |
| `SUPABASE_SERVICE_ROLE_KEY` | só `.env.local`       | Chave secreta, usada **apenas** pelo seed local                    |

> ⚠️ Nunca prefixe a `service_role` com `VITE_` e nunca a cadastre na Vercel: tudo que começa com
> `VITE_` vai para o navegador.

## Configurando o Supabase (uma vez)

1. Crie um projeto em [supabase.com](https://supabase.com) (região sugerida: São Paulo).
2. Em **Authentication → Sign In / Providers**, ative **Allow anonymous sign-ins**.
3. Aplique a migração [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql):
   ```powershell
   npx supabase login
   npx supabase link --project-ref <project-ref>
   npx supabase db push
   ```
   Ou cole o conteúdo do arquivo no **SQL Editor** do painel e clique em **Run**.
4. Preencha o `.env.local` e carregue as perguntas: `npm run db:seed`.

As tabelas têm RLS: o público só lê perguntas ativas, e cada sessão anônima só insere e lê as
próprias partidas.

## Scripts

| Comando                              | O que faz                                                                     |
| ------------------------------------ | ----------------------------------------------------------------------------- |
| `npm run dev`                        | Servidor de desenvolvimento                                                   |
| `npm run build`                      | Typecheck + build de produção em `dist/`                                      |
| `npm run preview`                    | Serve o build localmente                                                      |
| `npm test`                           | Testes unitários e de interface (Vitest)                                      |
| `npm run test:coverage`              | Testes com cobertura (mínimo de 80% no motor e em `lib`)                      |
| `npm run test:e2e`                   | E2E com Playwright + axe (na primeira vez: `npx playwright install chromium`) |
| `npm run lint` / `npm run typecheck` | ESLint / TypeScript                                                           |
| `npm run format`                     | Prettier                                                                      |
| `npm run content:validate`           | Valida os JSON de perguntas                                                   |
| `npm run db:seed`                    | Sincroniza as perguntas com o Supabase (local, usa a `service_role`)          |
| `npm run og:image`                   | Regera `public/og-image.png`                                                  |

## Editando as perguntas

As perguntas ficam em [`content/questions/`](content/questions/), um JSON por nível. Esse é a fonte da
verdade. Fluxo:

1. Edite o JSON.
2. Rode `npm run content:validate`. Ele confere ids únicos no formato `ini-001`/`int-001`/`adv-001`,
   textos dentro do tamanho, link `https://`, pelo menos 10 perguntas ativas por nível e de 35% a
   65% de respostas "verdadeiro".
3. Abra um PR. Depois do merge, rode `npm run db:seed`.

Para tirar uma pergunta do ar, use `"active": false` em vez de apagá-la, para que o id nunca seja
reutilizado. O seed também desativa (sem apagar) perguntas que sumiram do JSON. O fallback embutido
se atualiza no próximo deploy.

## Deploy na Vercel

1. Em [vercel.com](https://vercel.com), use **Add New → Project** e importe este repositório. O
   framework **Vite** é detectado sozinho (build `npm run build`, saída `dist`).
2. Em **Settings → Environment Variables** (Production e Preview), cadastre `VITE_SUPABASE_URL`,
   `VITE_SUPABASE_ANON_KEY` e `VITE_SITE_URL` com a URL de produção (ex.:
   `https://quiz-claude-code.vercel.app`).
3. Faça o deploy. Se você mudar `VITE_SITE_URL` depois, faça um **Redeploy**: canonical, tags Open
   Graph, `robots.txt` e `sitemap.xml` são gerados no build a partir dela.

O [`vercel.json`](vercel.json) já traz o rewrite das rotas da SPA (acessar `/quiz/iniciante`
direto não dá 404), os headers de segurança e o cache dos assets. Cada push na `main` publica em
produção e cada PR gera um preview.

O workflow de [CI](.github/workflows/ci.yml) roda validação de conteúdo, lint, typecheck, testes,
build e E2E em cada push e PR.

## Métricas (SQL Editor do Supabase)

```sql
-- Taxa de aprovação por nível
select level, count(*) partidas, round(avg(passed::int) * 100, 1) as pct_aprovacao
from quiz_attempts group by level;

-- Taxa de acerto por pergunta (calibração do conteúdo)
select a->>'questionId' as question_id, count(*) respostas,
       round(avg((a->>'correct')::boolean::int) * 100, 1) as pct_acerto
from quiz_attempts, jsonb_array_elements(answers) a
group by 1 having count(*) >= 30 order by pct_acerto;
```

## Estrutura

```
content/questions/   perguntas (fonte da verdade)
scripts/             validação de conteúdo, seed, og-image e plugin de SEO
supabase/            config da CLI e migrações
src/features/quiz/   motor puro: sorteio, nota, progressão, máquina de estados, cronômetro
src/lib/             schemas Zod, localStorage, Supabase e repositórios
src/content/         textos da interface e perguntas embutidas
src/components/      componentes de UI
src/pages/           Home, Quiz, Resultado e 404
tests/e2e/           teste de fumaça com Playwright + axe
```

A especificação completa está em [`prd.md`](prd.md).
