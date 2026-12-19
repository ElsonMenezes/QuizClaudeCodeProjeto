# PRD — Quiz Claude Code (Verdadeiro ou Falso)

> **Versão:** 1.0 · **Data:** 2026-12-19 · **Status:** aprovado para implementação
> **Leitor principal:** Claude Code (implementação). Onde este documento usa "DEVE", a regra é obrigatória; "PODE" indica opcional.

---

# PARTE 1 — NEGÓCIO

## 1. Visão geral e problema

O Claude Code evolui rápido e tem muitos conceitos: CLAUDE.md, permissões, hooks, subagents, MCP, skills. Quem decide pela adoção não sabe direito o que ele é e para que serve. Quem já usa costuma conhecer só o básico e subutiliza a ferramenta.

O **Quiz Claude Code** é um quiz web gratuito de **verdadeiro ou falso**, em português. Ele ensina e testa esse conhecimento em três níveis, da visão de negócio (o que é, benefícios) à técnica avançada (hooks, subagents, MCP, skills). Cada resposta é seguida de uma **explicação curta e um link para a documentação oficial**, então o usuário aprende enquanto joga.

> Projeto **não oficial**, sem afiliação com a Anthropic. O rodapé DEVE exibir esse aviso.

## 2. Público-alvo e personas

| Persona | Perfil | Nível de entrada | O que busca |
|---|---|---|---|
| **Paula, gestora de produto** | Não programa; avalia a adoção de IA no time | Iniciante | Entender o que é, para que serve e quais os benefícios e riscos |
| **Diego, dev júnior/pleno** | Programa e começou a usar o Claude Code há pouco | Iniciante → Intermediário | Aprender configuração, fluxos e boas práticas |
| **Rafael, tech lead** | Usa o Claude Code diariamente | Avançado | Validar o domínio de hooks, subagents, MCP e skills e descobrir lacunas |

## 3. Objetivos e métricas de sucesso

**Objetivo principal:** educar. **Secundários:** engajar (compartilhamento) e gerar dados sobre as dificuldades mais comuns.

Todas as métricas vêm da tabela `quiz_attempts` no Supabase (seção 9). As consultas de exemplo estão na seção 9.4.

| Métrica | Meta (60 dias após o lançamento) |
|---|---|
| Partidas concluídas | ≥ 500 |
| Usuários anônimos únicos com ≥ 1 partida | ≥ 200 |
| Taxa de aprovação (≥ 70%) no Iniciante | Entre 50% e 80% (fora dessa faixa, a dificuldade precisa de calibração) |
| Usuários aprovados no Iniciante que concluem uma partida no Intermediário | ≥ 35% |
| Qualidade do banco | Toda pergunta com taxa de acerto < 20% ou > 95% (com ≥ 30 respostas) passa por revisão |
| Lighthouse (mobile) | ≥ 90 em Performance, Acessibilidade, Boas Práticas e SEO |

Limitação conhecida: só partidas **concluídas** são gravadas, então a taxa de abandono não é medida no MVP.

## 4. Escopo

### 4.1 MVP (dentro do escopo)
- Tela inicial com os 3 níveis, mostrando o estado de cada um (bloqueado, liberado, melhor nota).
- Partida de 10 perguntas V/F sorteadas do nível, com cronômetro de 20s por pergunta.
- Feedback imediato após cada resposta: certo/errado, resposta correta, explicação e link para a documentação.
- Tela de resultado: nota, aprovação, desbloqueio do próximo nível e desempenho por categoria.
- Desbloqueio de níveis (≥ 70%) e melhor nota por nível, salvos no navegador (localStorage).
- Configurações: modo do cronômetro (normal, estendido ou desligado), tema (sistema, claro ou escuro) e zerar o progresso.
- Compartilhamento do resultado (Web Share API, com cópia para a área de transferência como fallback).
- Perguntas servidas pelo **Supabase**, com fallback para uma cópia em JSON embutida no build.
- Gravação de cada partida concluída no **Supabase**, com login anônimo e fila offline.
- Perguntas mantidas em JSON no repositório e sincronizadas com o Supabase por script de seed.
- SEO básico (meta tags, Open Graph, sitemap, robots), WCAG 2.1 AA, layout responsivo mobile-first.
- Deploy na **Vercel**.

### 4.2 Fora de escopo (melhorias futuras)
- Lista de revisão das perguntas erradas na tela de resultado.
- Ranking global e apelidos. Quando entrar, a correção das respostas DEVE migrar para uma função RPC no servidor.
- Filtro ou partida por categoria.
- PWA instalável e uso offline completo.
- Versão em inglês ou outros idiomas (os textos já ficam isolados em `src/content/texts.ts`).
- Login com e-mail ou Google e sincronização do progresso entre dispositivos.
- Painel administrativo para editar perguntas.
- Analytics de terceiros (Vercel Analytics, GA4).

## 5. Regras de negócio

| ID | Regra |
|---|---|
| RN-01 | Existem 3 níveis, nesta ordem: `iniciante`, `intermediario`, `avancado`. Na interface: "Iniciante", "Intermediário", "Avançado". |
| RN-02 | O nível Iniciante está sempre liberado. Os outros começam bloqueados. |
| RN-03 | Uma partida tem **10 perguntas**, sorteadas sem repetição entre as perguntas **ativas** do nível, em ordem aleatória (Fisher–Yates). Se o nível tiver menos de 10 ativas, a partida usa todas, e o total passa a ser esse número. |
| RN-04 | Acerto vale 1 ponto. Erro ou tempo esgotado vale 0. |
| RN-05 | Nota = `Math.round(acertos / total * 100)`, de 0 a 100. |
| RN-06 | **Aprovação:** nota ≥ 70. Ser aprovado em um nível libera o próximo **de forma permanente**, mesmo que partidas seguintes tenham nota menor. |
| RN-07 | **Melhor nota** por nível = maior nota já obtida nele. |
| RN-08 | **Cronômetro:** 20s por pergunta no modo `normal`, 40s no `estendido`, nenhum no `desligado`. O padrão é `normal`. O cronômetro **pausa** enquanto o feedback está na tela. Se o tempo acabar, a pergunta conta como erro e o feedback aparece com o texto "Tempo esgotado". |
| RN-09 | Partidas em qualquer modo de cronômetro valem igualmente para nota, aprovação e desbloqueio (requisito de acessibilidade WCAG 2.2.1). |
| RN-10 | A resposta não pode ser alterada depois de dada. |
| RN-11 | Abandonar a partida (sair ou fechar a aba) descarta tudo: nada é salvo e nada conta para o progresso. |
| RN-12 | Toda partida concluída é gravada no Supabase (RF-09). Se a gravação falhar, ela vai para uma fila local e é reenviada depois. |
| RN-13 | Ser aprovado no Avançado mostra uma mensagem de conclusão da trilha (não há próximo nível). |
| RN-14 | Categorias (etiquetas): `fundamentos`, `negocio`, `configuracao`, `hooks`, `subagents`, `mcp`, `skills`, `boas-praticas`. Na interface: "Fundamentos", "Negócio", "Configuração", "Hooks", "Subagents", "MCP", "Skills", "Boas práticas". |

---

# PARTE 2 — TÉCNICA

## 6. Stack e justificativa

| Camada | Escolha | Justificativa |
|---|---|---|
| Linguagem | **TypeScript** (strict) | Tipagem do modelo de dados e menos erros em tempo de execução |
| Frontend | **React** + **Vite** (versões estáveis atuais) | SPA leve, build rápido, ecossistema amplo |
| Rotas | **React Router** | Rotas da SPA (`/`, `/quiz/:nivel`, `/resultado`) |
| Estilo | **Tailwind CSS v4** (`@tailwindcss/vite`) | Produtividade, tema escuro via classe, design responsivo |
| Validação | **Zod** | Um só schema valida o JSON de conteúdo, os dados do Supabase e o localStorage |
| Backend/BaaS | **Supabase** (Postgres + Auth anônimo + RLS) | Banco gerenciado sem servidor próprio, plano gratuito, segurança por linha (RLS) |
| Cliente do banco | `@supabase/supabase-js` | SDK oficial |
| Testes | **Vitest** + **Testing Library**; **Playwright** para 1 teste E2E de fumaça | Testes unitários da lógica e da UI e do fluxo completo |
| Qualidade | ESLint + Prettier | Padronização |
| Hospedagem | **Vercel** (plano Hobby) | Deploy contínuo pelo GitHub, previews por PR, custo zero |
| Runtime local | Node.js 22 LTS ou superior | Exigido pelo Vite e pelas ferramentas |

**Custo previsto:** R$ 0 (planos gratuitos). Observações:
- No plano gratuito, o Supabase **pausa projetos sem atividade por 1 semana**. Nesse caso o fallback em JSON (RF-08) mantém o quiz funcionando.
- O plano Hobby da Vercel é para uso **não comercial**. Se o projeto passar a ter uso comercial, migrar para o Pro.

## 7. Arquitetura

```
┌───────────────────────── Navegador ─────────────────────────┐
│  React SPA (Vite build estático servido pela Vercel)         │
│                                                              │
│  UI (pages/components) ──► quiz engine (lógica pura)         │
│        │                                                     │
│        ├─► questionsRepo ──► Supabase (select questions)     │
│        │        └─ fallback ─► JSON embutido no bundle       │
│        ├─► attemptsRepo  ──► Supabase (insert quiz_attempts) │
│        │        └─ falha ──► fila em localStorage            │
│        └─► storage (localStorage: progresso, config, fila)   │
└──────────────────────────────────────────────────────────────┘
            │ HTTPS (chave pública + JWT anônimo)
┌───────────▼──────── Supabase ───────────┐
│ Auth: login anônimo                      │
│ Postgres: questions, quiz_attempts + RLS │
└──────────────────────────────────────────┘

Fluxo de conteúdo:  content/questions/*.json ──(npm run db:seed, local, service role)──► Supabase.questions
```

Princípios:
1. **A lógica do quiz é pura e testável** (`src/features/quiz/`), sem React e sem I/O.
2. **O acesso a dados fica isolado em repositórios** (`questionsRepo`, `attemptsRepo`). A UI nunca chama o Supabase diretamente.
3. **Degradação elegante:** sem Supabase, o quiz funciona por completo com o JSON embutido e a fila local.
4. **A chave `service_role` nunca vai para o frontend nem para a Vercel.** Ela só é usada localmente pelo script de seed.

### 7.1 Estrutura de pastas

```
quiz-claude-code/
├─ content/
│  └─ questions/
│     ├─ iniciante.json
│     ├─ intermediario.json
│     └─ avancado.json
├─ public/
│  ├─ favicon.svg
│  ├─ og-image.png            # 1200×630
│  ├─ robots.txt
│  └─ sitemap.xml
├─ scripts/
│  ├─ validate-content.ts     # valida os JSON com Zod (também roda no CI)
│  └─ seed.ts                 # upsert das perguntas no Supabase
├─ supabase/
│  ├─ config.toml             # gerado pelo `supabase init`
│  └─ migrations/
│     └─ 0001_init.sql
├─ src/
│  ├─ main.tsx
│  ├─ App.tsx                 # rotas + providers
│  ├─ pages/
│  │  ├─ HomePage.tsx
│  │  ├─ QuizPage.tsx
│  │  ├─ ResultPage.tsx
│  │  └─ NotFoundPage.tsx
│  ├─ components/
│  │  ├─ LevelCard.tsx
│  │  ├─ QuestionCard.tsx
│  │  ├─ AnswerButtons.tsx
│  │  ├─ TimerBar.tsx
│  │  ├─ FeedbackPanel.tsx
│  │  ├─ QuizProgress.tsx
│  │  ├─ CategoryBreakdown.tsx
│  │  ├─ ShareButton.tsx
│  │  ├─ SettingsDialog.tsx
│  │  ├─ ConfirmDialog.tsx
│  │  ├─ Header.tsx
│  │  └─ Footer.tsx
│  ├─ features/quiz/
│  │  ├─ types.ts             # Level, Category, Question, AnswerRecord, QuizResult
│  │  ├─ draw.ts              # sorteio (Fisher–Yates, RNG injetável)
│  │  ├─ scoring.ts           # nota, aprovação, desempenho por categoria
│  │  ├─ progression.ts       # desbloqueio e melhor nota
│  │  ├─ quizReducer.ts       # máquina de estados da partida
│  │  └─ useTimer.ts          # hook do cronômetro (pausável)
│  ├─ lib/
│  │  ├─ schemas.ts           # schemas Zod (Question, StoredState, AttemptPayload)
│  │  ├─ supabase.ts          # createClient + ensureAnonymousSession()
│  │  ├─ questionsRepo.ts
│  │  ├─ attemptsRepo.ts      # insert + fila offline + flush
│  │  ├─ storage.ts           # leitura/escrita versionada no localStorage
│  │  └─ share.ts
│  ├─ content/
│  │  ├─ texts.ts             # TODOS os textos da UI (pt-BR)
│  │  └─ bundledQuestions.ts  # importa content/questions/*.json (fallback)
│  └─ styles/index.css
├─ tests/e2e/quiz.spec.ts     # Playwright
├─ .env.example
├─ vercel.json
├─ package.json
└─ README.md
```

## 8. Modelo de dados

### 8.1 Pergunta: formato no JSON (fonte da verdade)

Cada arquivo `content/questions/<nivel>.json` é um **array** de perguntas:

```json
{
  "id": "adv-002",
  "level": "avancado",
  "category": "hooks",
  "statement": "Em um hook PreToolUse, sair com código 2 bloqueia a chamada da ferramenta e envia o stderr de volta ao Claude.",
  "answer": true,
  "explanation": "O código de saída 2 é o sinal de bloqueio: a ferramenta não é executada e o texto de stderr chega ao Claude como feedback. O código 0 deixa seguir; outros códigos são erros que não bloqueiam.",
  "sourceUrl": "https://code.claude.com/docs/en/hooks"
}
```

Regras de validação (Zod, em `src/lib/schemas.ts`, usadas por `scripts/validate-content.ts`):

| Campo | Regra |
|---|---|
| `id` | String única em todo o banco, padrão `^(ini|int|adv)-\d{3}$`. O prefixo DEVE corresponder ao `level`. Uma vez publicado, um id nunca é reutilizado. |
| `level` | `"iniciante" \| "intermediario" \| "avancado"` e igual ao nome do arquivo |
| `category` | Uma das 8 categorias da RN-14 |
| `statement` | 10 a 220 caracteres. Uma afirmação, não uma pergunta. Sem duplas negações. |
| `answer` | `true` (verdadeiro) ou `false` (falso) |
| `explanation` | 20 a 600 caracteres. Explica **por que** a afirmação é verdadeira ou falsa. |
| `sourceUrl` | URL `https://` da documentação oficial ou de material oficial da Anthropic |
| `active` | Opcional, padrão `true`. `false` tira a pergunta dos sorteios sem apagá-la. |

Regras do conjunto: no mínimo **10 perguntas ativas por nível** (meta: 20). Em cada nível, entre 35% e 65% das respostas DEVEM ser `true`.

### 8.2 Supabase: migração `supabase/migrations/0001_init.sql`

```sql
-- Tipos
create type public.quiz_level as enum ('iniciante', 'intermediario', 'avancado');

-- Perguntas
create table public.questions (
  id           text primary key check (id ~ '^(ini|int|adv)-[0-9]{3}$'),
  level        public.quiz_level not null,
  category     text not null check (category in
                 ('fundamentos','negocio','configuracao','hooks',
                  'subagents','mcp','skills','boas-praticas')),
  statement    text not null check (char_length(statement) between 10 and 220),
  answer       boolean not null,
  explanation  text not null check (char_length(explanation) between 20 and 600),
  source_url   text not null check (source_url like 'https://%'),
  active       boolean not null default true,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index questions_level_active_idx on public.questions (level) where active;

alter table public.questions enable row level security;
create policy "questions: leitura pública das ativas"
  on public.questions for select
  to anon, authenticated
  using (active);
-- Sem policies de insert/update/delete: só a service_role (seed) escreve.

-- Partidas concluídas
create table public.quiz_attempts (
  id                 uuid primary key default gen_random_uuid(),
  user_id            uuid not null default auth.uid()
                       references auth.users (id) on delete cascade,
  client_attempt_id  uuid not null unique,         -- idempotência da fila offline
  level              public.quiz_level not null,
  total              smallint not null check (total between 1 and 50),
  correct            smallint not null check (correct >= 0),
  score_pct          smallint not null check (score_pct between 0 and 100),
  passed             boolean not null,
  timer_mode         text not null check (timer_mode in ('normal','estendido','desligado')),
  duration_ms        integer not null check (duration_ms >= 0),
  answers            jsonb not null check (jsonb_typeof(answers) = 'array'),
  played_at          timestamptz not null,           -- horário de conclusão no cliente
  created_at         timestamptz not null default now(),
  constraint correct_le_total check (correct <= total)
);
create index quiz_attempts_level_created_idx on public.quiz_attempts (level, created_at);
create index quiz_attempts_user_idx on public.quiz_attempts (user_id);

alter table public.quiz_attempts enable row level security;
create policy "attempts: usuário insere as próprias"
  on public.quiz_attempts for insert
  to authenticated
  with check (user_id = auth.uid());
create policy "attempts: usuário lê as próprias"
  on public.quiz_attempts for select
  to authenticated
  using (user_id = auth.uid());
-- Sem update/delete pelo cliente.
```

Formato de cada item de `quiz_attempts.answers`:

```json
{ "questionId": "adv-002", "category": "hooks", "given": true, "correct": true, "timedOut": false, "timeMs": 7340 }
```
(`given` é `null` quando o tempo se esgota.)

### 8.3 Tipos TypeScript principais (`src/features/quiz/types.ts`)

```ts
export type Level = 'iniciante' | 'intermediario' | 'avancado';
export type Category =
  | 'fundamentos' | 'negocio' | 'configuracao' | 'hooks'
  | 'subagents' | 'mcp' | 'skills' | 'boas-praticas';
export type TimerMode = 'normal' | 'estendido' | 'desligado';

export interface Question {
  id: string; level: Level; category: Category;
  statement: string; answer: boolean; explanation: string; sourceUrl: string;
}

export interface AnswerRecord {
  questionId: string; category: Category;
  given: boolean | null; correct: boolean; timedOut: boolean; timeMs: number;
}

export interface QuizResult {
  clientAttemptId: string; level: Level; total: number; correct: number;
  scorePct: number; passed: boolean; timerMode: TimerMode;
  durationMs: number; answers: AnswerRecord[]; playedAt: string; // ISO
}
```

O mapeamento camelCase ↔ snake_case acontece **somente** em `questionsRepo` e `attemptsRepo`.

### 8.4 localStorage (`src/lib/storage.ts`)

Chave única `ccquiz:v1`, validada com Zod na leitura. Se o valor for inválido, usa o estado padrão e o sobrescreve.

```ts
interface StoredState {
  version: 1;
  progress: Record<Level, { unlocked: boolean; bestScorePct: number | null; plays: number }>;
  settings: { timerMode: TimerMode; theme: 'system' | 'light' | 'dark' };
  pendingAttempts: QuizResult[];   // fila offline, máx. 50 (descarta as mais antigas)
}
// Padrão: iniciante.unlocked = true; os demais false; timerMode 'normal'; theme 'system'.
```

## 9. Integração com o Supabase

### 9.1 Sessão anônima
- Na inicialização do app, `ensureAnonymousSession()`: se `supabase.auth.getSession()` não retornar sessão, chama `supabase.auth.signInAnonymously()`. A sessão persiste no localStorage (comportamento padrão do supabase-js).
- Se falhar, o app segue normalmente: as perguntas vêm do fallback e as partidas vão para a fila.
- Pré-requisito: **Anonymous Sign-Ins habilitado** em Authentication → Providers no painel do Supabase.

### 9.2 Leitura de perguntas (`questionsRepo.getActiveByLevel(level)`)
- `select id, level, category, statement, answer, explanation, source_url from questions where level = $1 and active`.
- Timeout de **5s**. Em caso de erro, timeout ou zero resultados, usa `bundledQuestions` filtradas pelo nível. Cada linha recebida é validada com Zod, e linhas inválidas são descartadas com `console.warn`.
- Cache em memória por nível durante a sessão da página.
- O gabarito (`answer`) chega ao cliente. Isso é aceitável no MVP (objetivo educacional, sem ranking) e fica documentado como débito para quando o ranking entrar.

### 9.3 Gravação de partidas (`attemptsRepo`)
- `save(result)`: faz o `insert` em `quiz_attempts` (sem `user_id`, que vem do default `auth.uid()`). Se der erro de rede ou de auth, adiciona o resultado em `pendingAttempts`. O erro `23505` (`client_attempt_id` duplicado) conta como **sucesso**.
- `flushPending()`: roda na inicialização (depois da sessão anônima) e no evento `online`. Reenvia os itens em ordem e remove da fila os enviados com sucesso.
- A gravação **nunca bloqueia a UI**: a tela de resultado aparece imediatamente.

### 9.4 Consultas de métricas (SQL Editor do Supabase)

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

### 9.5 Seed (`scripts/seed.ts`, comando `npm run db:seed`)
1. Lê e valida os 3 JSON (falha e encerra com código ≠ 0 se algum for inválido).
2. Faz `upsert` por `id` em `questions` (campos em snake_case, `updated_at = now()`).
3. Marca `active = false` nas perguntas que estão no banco mas não estão no JSON. Nunca apaga.
4. Mostra o resumo: inseridas, atualizadas, desativadas.
- Usa `SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY` de `.env.local` (via `dotenv`). Roda **só localmente** ou em CI com segredo.

## 10. Requisitos funcionais

| ID | Requisito |
|---|---|
| RF-01 | A Home lista os 3 níveis com nome, descrição curta, estado (bloqueado com cadeado e dica "Faça 70% ou mais no nível anterior" / liberado) e melhor nota. |
| RF-02 | Clicar em um nível liberado abre `/quiz/:nivel` e inicia uma partida conforme a RN-03. Acessar um nível bloqueado pela URL redireciona para `/` com um aviso. Um `:nivel` inválido leva à página 404. |
| RF-03 | A tela da pergunta mostra o nível, "Pergunta N de T", a barra de progresso, a etiqueta da categoria, a afirmação, o cronômetro (se ativo) e os botões **Verdadeiro** e **Falso**. |
| RF-04 | Ao responder ou quando o tempo acaba: os botões são desabilitados, o cronômetro pausa e o painel de feedback aparece com o status (Correto! / Incorreto / Tempo esgotado), a resposta correta, a explicação, o link "Saiba mais na documentação" (nova aba, `rel="noopener noreferrer"`) e o botão "Próxima" (ou "Ver resultado" na última pergunta). |
| RF-05 | A tela de resultado mostra acertos/total, nota em %, a mensagem por faixa (≥ 90: "Excelente!", 70–89: "Aprovado!", < 70: "Quase lá — revise e tente de novo"), um aviso de desbloqueio quando aplicável (ou de conclusão da trilha, RN-13) e o desempenho por categoria (acertos/total por categoria presente na partida). Botões: Jogar novamente, Próximo nível (se liberado e existir), Compartilhar, Início. |
| RF-06 | O progresso é atualizado no localStorage ao concluir a partida (RN-06, RN-07, `plays += 1`). |
| RF-07 | O diálogo de Configurações (ícone no Header) permite trocar o modo do cronômetro, trocar o tema e zerar o progresso (com confirmação). As mudanças são salvas na hora. Mudar o cronômetro no meio de uma partida só vale para a próxima. |
| RF-08 | As perguntas vêm do Supabase, com fallback transparente para o JSON embutido (9.2). |
| RF-09 | Cada partida concluída é gravada no Supabase com fila offline (9.3). |
| RF-10 | O botão Compartilhar usa `navigator.share` quando existe. Senão, copia o texto para a área de transferência e mostra "Copiado!". Texto: `Fiz {nota}% no nível {Nível} do Quiz Claude Code! Teste seus conhecimentos: {URL}`. O texto não leva nenhum dado pessoal. |
| RF-11 | O botão "Sair" na partida pede confirmação ("Sua partida não será salva") e volta para a Home (RN-11). |
| RF-12 | Acessar `/resultado` sem uma partida recém-concluída redireciona para `/`. |
| RF-13 | O rodapé traz o aviso "Projeto não oficial, sem afiliação com a Anthropic." e um link para o repositório. |

## 11. Requisitos não funcionais

| ID | Requisito |
|---|---|
| RNF-01 Desempenho | Lighthouse mobile ≥ 90 em todas as categorias. JS inicial ≤ 150 KB gzip. LCP < 2,5s em 4G. |
| RNF-02 Acessibilidade | WCAG 2.1 AA: contraste AA nos dois temas; navegação completa por teclado com foco visível; atalhos **V** (verdadeiro), **F** (falso) e **Enter** (próxima); feedback anunciado via `aria-live="polite"`; o cronômetro anuncia só aos 10s e 5s restantes (sem anunciar cada segundo); cronômetro ajustável ou desligável (RN-08/09); `prefers-reduced-motion` respeitado; HTML semântico, com um `h1` por página e `lang="pt-BR"`. |
| RNF-03 Responsividade | Mobile-first, funcional de 320px a 1920px. Alvos de toque ≥ 44×44px. |
| RNF-04 SEO | `<title>` e `meta description` em `index.html`, Open Graph e Twitter Card com `og-image.png`, `robots.txt`, `sitemap.xml` e URL canônica. |
| RNF-05 Segurança | RLS ativo em todas as tabelas. Só a chave pública (anon/publishable) vai para o frontend. A `service_role` fica fora do repositório e da Vercel. `.env.local` no `.gitignore`. Headers de segurança no `vercel.json` (`X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`). |
| RNF-06 Privacidade (LGPD) | Nenhum dado pessoal coletado. O ID anônimo do Supabase não identifica a pessoa. Sem cookies de rastreamento e, portanto, sem banner de consentimento. O rodapé ou a página explica que resultados anônimos são gravados para melhorar o quiz. |
| RNF-07 Resiliência | Com o Supabase indisponível, o quiz funciona por completo (fallback e fila). |
| RNF-08 Manutenibilidade | TypeScript strict, ESLint sem erros, cobertura ≥ 80% em `src/features/quiz/` e `src/lib/`. Nenhum texto de UI fora de `src/content/texts.ts`. |
| RNF-09 Compatibilidade | Duas últimas versões de Chrome, Edge, Firefox e Safari (desktop e mobile). |
| RNF-10 Custo | R$ 0/mês nos planos gratuitos do Supabase e da Vercel. |

## 12. Fluxo de telas e componentes

```
[Home /] ──clica nível liberado──► [Quiz /quiz/:nivel]
   ▲  │                               │  loop ×10:
   │  └─⚙ Configurações (diálogo)     │   Pergunta ──responde/timeout──► Feedback ──Próxima──┐
   │                                  │      ▲─────────────────────────────────────────────┘
   │                                  └─ última ──► [Resultado /resultado]
   │                                                   │ Jogar novamente ─► /quiz/:nivel
   └──────────── Início / Sair (confirmação) ◄─────────┤ Próximo nível ──► /quiz/:proximo
                                                       └ Compartilhar
```

**Máquina de estados da partida (`quizReducer`):**

| Estado | Evento | Próximo estado / efeito |
|---|---|---|
| `loading` | `LOADED(questions)` | `answering(index=0)`; o cronômetro começa |
| `answering` | `ANSWER(value)` | `feedback`; registra a resposta, o cronômetro pausa |
| `answering` | `TIMEOUT` | `feedback`; registra `given=null, timedOut=true` |
| `feedback` | `NEXT` (não é a última) | `answering(index+1)`; o cronômetro reinicia |
| `feedback` | `NEXT` (é a última) | `finished`; calcula o `QuizResult`, atualiza o progresso, `attemptsRepo.save` e navega para `/resultado` |

**Componentes principais:**

| Componente | Responsabilidade |
|---|---|
| `LevelCard` | Nível, descrição, estado bloqueado/liberado, melhor nota e CTA |
| `QuestionCard` | Etiqueta da categoria + afirmação |
| `AnswerButtons` | Botões V/F + atalhos de teclado. Desabilitados após responder |
| `TimerBar` | Barra regressiva + segundos restantes. Fica oculta no modo `desligado` |
| `FeedbackPanel` | Status, resposta correta, explicação, link e botão Próxima. Recebe o foco ao aparecer |
| `QuizProgress` | "Pergunta N de T" + barra |
| `CategoryBreakdown` | Lista de acertos/total por categoria |
| `ShareButton` | RF-10 |
| `SettingsDialog` | RF-07 (diálogo acessível, com foco preso e fechamento com Esc) |

**Identidade visual:** marca própria (sem logo ou cores da Anthropic). Paleta com primária índigo, sucesso verde, erro vermelho e neutros em cinza-azulado, todos validados para contraste AA nos temas claro e escuro. Fontes: **Inter** (texto) e **JetBrains Mono** (detalhes "de terminal": etiquetas, contador, cronômetro). Tema escuro via classe `dark` no `<html>`, respeitando `prefers-color-scheme` quando o tema é `system`.

## 13. Critérios de aceite por funcionalidade

**CA-01 Home e níveis**
- [ ] No primeiro acesso, só o Iniciante está liberado. Os outros mostram cadeado e a dica.
- [ ] Depois de 7/10 no Iniciante, o Intermediário aparece liberado ao voltar para a Home.
- [ ] A melhor nota exibida é a maior obtida, não a última.
- [ ] Abrir `/quiz/avancado` com o nível bloqueado redireciona para `/` com um aviso.

**CA-02 Partida**
- [ ] A partida tem 10 perguntas distintas, todas do nível escolhido e ativas.
- [ ] Duas partidas seguidas têm ordem diferente (teste com RNG injetado).
- [ ] Com o cronômetro `normal`, sem responder, aos 20s aparece "Tempo esgotado" e a pergunta conta como erro.
- [ ] O cronômetro não corre enquanto o feedback está visível.
- [ ] Os atalhos V, F e Enter funcionam. Responder duas vezes a mesma pergunta não é possível.
- [ ] "Sair" com confirmação descarta a partida: o progresso não muda e nada é gravado.

**CA-03 Feedback**
- [ ] Mostra o status, a resposta correta, a explicação e o link da documentação (abre em nova aba).
- [ ] O leitor de tela anuncia o status. O foco vai para o painel.

**CA-04 Resultado**
- [ ] A nota segue a RN-05. A aprovação acontece exatamente com nota ≥ 70 (teste de borda: 7/10 aprova, 6/10 reprova).
- [ ] O desempenho por categoria soma o total de perguntas da partida.
- [ ] Ser aprovado no Avançado mostra a mensagem de conclusão da trilha e não mostra "Próximo nível".
- [ ] Recarregar `/resultado` redireciona para `/`.

**CA-05 Configurações**
- [ ] O modo `estendido` dá 40s; o `desligado` esconde o cronômetro. Partidas em ambos os modos liberam níveis normalmente.
- [ ] O tema persiste depois de recarregar. "Zerar progresso" (após confirmar) volta ao estado padrão.

**CA-06 Supabase: perguntas**
- [ ] Com o Supabase configurado, as perguntas vêm do banco (verificável na aba Network).
- [ ] Com uma URL inválida ou offline, a partida funciona com o JSON embutido, sem erro visível.
- [ ] Um usuário anônimo não consegue inserir, alterar nem apagar em `questions` (testado via SQL/REST).

**CA-07 Supabase: partidas**
- [ ] Ao concluir, uma linha é criada em `quiz_attempts` com `user_id` = ID anônimo da sessão.
- [ ] Concluir offline guarda o resultado na fila. Ao voltar a conexão (ou recarregar), a linha é criada uma única vez.
- [ ] Um usuário não consegue ler partidas de outro usuário (RLS).

**CA-08 Compartilhar**
- [ ] No celular abre a folha de compartilhamento nativa. No desktop sem Web Share, copia o texto e mostra "Copiado!".

**CA-09 Conteúdo e seed**
- [ ] `npm run content:validate` falha com mensagem clara para id duplicado, categoria inválida, nível com menos de 10 perguntas ou proporção V/F fora de 35–65%.
- [ ] `npm run db:seed` executado duas vezes seguidas não duplica nada. Remover uma pergunta do JSON e rodar o seed a marca como `active = false`.

**CA-10 Qualidade e deploy**
- [ ] `npm run lint`, `npm run typecheck`, `npm test` e `npm run build` passam sem erros.
- [ ] O E2E de fumaça (Playwright) completa uma partida do Iniciante com o fallback local.
- [ ] Na URL da Vercel, Lighthouse mobile ≥ 90 nas 4 categorias. Rotas internas acessadas diretamente (ex.: `/quiz/iniciante`) não dão 404.

## 14. Plano de implementação (ordem sugerida)

Cada fase termina com lint, typecheck e testes passando.

| Fase | Entregas | Concluída quando |
|---|---|---|
| **0. Setup** | Projeto Vite React-TS; Tailwind v4; React Router; Zod; Vitest + Testing Library; ESLint + Prettier; scripts do `package.json` (seção 15); `.env.example`; `.gitignore`; Git inicializado | `npm run dev` abre uma página em branco estilizada; `npm test` roda |
| **1. Conteúdo** | `types.ts`, `schemas.ts`, 3 JSON com as perguntas do Anexo, `validate-content.ts`, `bundledQuestions.ts` | CA-09 (parte de validação) |
| **2. Motor do quiz** | `draw.ts`, `scoring.ts`, `progression.ts`, `quizReducer.ts`, `useTimer.ts`, com testes unitários | Cobertura ≥ 80% em `features/quiz`; bordas de 70% testadas |
| **3. Telas** | `texts.ts`, Header/Footer, Home, Quiz, Feedback, Resultado, 404, usando só o fallback local | Fluxo completo jogável localmente; CA-01 a CA-04 |
| **4. Persistência e configurações** | `storage.ts`, `SettingsDialog`, tema, modos de cronômetro | CA-05; o progresso sobrevive ao reload |
| **5. Supabase** | `supabase init`, migração `0001_init.sql`, `supabase.ts` (sessão anônima), `questionsRepo`, `attemptsRepo` com fila, `seed.ts` | CA-06, CA-07, CA-09 |
| **6. Acabamento** | Compartilhar, SEO (meta, OG, sitemap, robots), revisão de acessibilidade (axe), headers de segurança, E2E Playwright | CA-03, CA-08 e itens de RNF-02/04/05 |
| **7. Deploy** | Projeto na Vercel com variáveis de ambiente, `vercel.json`, README | CA-10 em produção |

## 15. Execução local e deploy

### 15.1 Variáveis de ambiente (`.env.example`)

```bash
# Frontend (expostas ao navegador — apenas chaves PÚBLICAS)
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<anon-ou-publishable-key>
VITE_SITE_URL=http://localhost:5173

# Apenas para scripts locais (NUNCA prefixar com VITE_, NUNCA cadastrar na Vercel)
SUPABASE_URL=https://<project-ref>.supabase.co
SUPABASE_SERVICE_ROLE_KEY=<service-role-key>
```

Se as variáveis `VITE_SUPABASE_*` estiverem ausentes, o app DEVE funcionar só com o fallback local, sem quebrar.

### 15.2 Scripts do `package.json`

| Script | Comando |
|---|---|
| `dev` | `vite` |
| `build` | `tsc -b && vite build` |
| `preview` | `vite preview` |
| `test` | `vitest run` |
| `test:e2e` | `playwright test` |
| `lint` | `eslint .` |
| `typecheck` | `tsc -b --noEmit` |
| `content:validate` | `tsx scripts/validate-content.ts` |
| `db:seed` | `tsx scripts/seed.ts` |

### 15.3 Execução local

```powershell
npm install
copy .env.example .env.local   # preencha as chaves
npm run content:validate
npm run dev                    # http://localhost:5173
```

### 15.4 Configuração do Supabase (uma vez)

1. Crie um projeto em supabase.com (região: São Paulo, `sa-east-1`).
2. Em **Authentication → Providers**, habilite **Anonymous Sign-Ins**.
3. Aplique a migração:
   ```powershell
   npx supabase login
   npx supabase link --project-ref <project-ref>
   npx supabase db push
   ```
4. Carregue as perguntas: `npm run db:seed`.
5. Copie a URL e a chave pública (Project Settings → API) para `.env.local` e para a Vercel.

### 15.5 Deploy na Vercel

1. Suba o repositório para o GitHub.
2. Em vercel.com, use **Add New → Project** e importe o repositório. A Vercel detecta o framework **Vite** (build `npm run build`, saída `dist`).
3. Em **Settings → Environment Variables** (Production e Preview), cadastre `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` e `VITE_SITE_URL` (URL de produção).
4. `vercel.json` na raiz:
   ```json
   {
     "rewrites": [{ "source": "/((?!assets/|.*\\..*).*)", "destination": "/index.html" }],
     "headers": [{
       "source": "/(.*)",
       "headers": [
         { "key": "X-Content-Type-Options", "value": "nosniff" },
         { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" },
         { "key": "X-Frame-Options", "value": "DENY" }
       ]
     }]
   }
   ```
5. Cada push na `main` publica em produção, e cada PR gera um preview.
6. Depois do primeiro deploy, atualize `sitemap.xml`, a URL canônica e as tags OG com o domínio final.

**Atualizar perguntas:** edite o JSON → `npm run content:validate` → PR → merge → `npm run db:seed`. O fallback embutido se atualiza no próximo deploy.

---

# ANEXO — Banco inicial de perguntas (30)

> Conteúdo inicial dos arquivos `content/questions/*.json`, com 10 perguntas por nível. **Antes do lançamento**, revise cada afirmação contra a documentação atual (o Claude Code muda com frequência) e confirme que cada `sourceUrl` abre corretamente. Meta pós-MVP: 20 por nível.

## A.1 `content/questions/iniciante.json`

```json
[
  {
    "id": "ini-001",
    "level": "iniciante",
    "category": "fundamentos",
    "statement": "O Claude Code é uma ferramenta de programação agêntica da Anthropic que pode ler o código, editar arquivos e executar comandos no seu projeto.",
    "answer": true,
    "explanation": "O Claude Code vai além de sugerir trechos de código: ele navega pela base de código, edita arquivos e roda comandos (como testes e git), sempre dentro das permissões que você concede.",
    "sourceUrl": "https://code.claude.com/docs/en/overview"
  },
  {
    "id": "ini-002",
    "level": "iniciante",
    "category": "fundamentos",
    "statement": "O Claude Code só funciona dentro do navegador; não há como usá-lo no terminal.",
    "answer": false,
    "explanation": "O Claude Code nasceu como ferramenta de terminal (CLI) e hoje também está disponível em extensões de IDE, no app desktop e na web. O terminal continua sendo um dos principais jeitos de usá-lo.",
    "sourceUrl": "https://code.claude.com/docs/en/overview"
  },
  {
    "id": "ini-003",
    "level": "iniciante",
    "category": "negocio",
    "statement": "O Claude Code só serve para gerar código novo; ele não ajuda a entender uma base de código existente.",
    "answer": false,
    "explanation": "Entender código existente é um dos usos mais comuns: você pode pedir uma visão geral da arquitetura, perguntar onde algo é implementado ou como um fluxo funciona, e ele explora os arquivos para responder.",
    "sourceUrl": "https://code.claude.com/docs/en/common-workflows"
  },
  {
    "id": "ini-004",
    "level": "iniciante",
    "category": "fundamentos",
    "statement": "Por padrão, o Claude Code pede permissão antes de ações que alteram o ambiente, como editar arquivos ou executar comandos.",
    "answer": true,
    "explanation": "O Claude Code usa um sistema de permissões: ações sensíveis exigem aprovação, a menos que você as libere explicitamente por regras de permissão ou pela escolha de um modo de permissão.",
    "sourceUrl": "https://code.claude.com/docs/en/iam"
  },
  {
    "id": "ini-005",
    "level": "iniciante",
    "category": "negocio",
    "statement": "O Claude Code só pode ser usado em projetos escritos em Python.",
    "answer": false,
    "explanation": "O Claude Code não é limitado a uma linguagem: ele trabalha com as linguagens e ferramentas presentes no seu projeto, como JavaScript/TypeScript, Python, Java, Go, SQL e muitas outras.",
    "sourceUrl": "https://code.claude.com/docs/en/overview"
  },
  {
    "id": "ini-006",
    "level": "iniciante",
    "category": "fundamentos",
    "statement": "O CLAUDE.md é um arquivo de instruções que o Claude Code carrega automaticamente no início da sessão para entender o projeto.",
    "answer": true,
    "explanation": "O CLAUDE.md funciona como memória do projeto: nele ficam comandos de build e teste, convenções de código e outras orientações que o Claude lê automaticamente ao iniciar.",
    "sourceUrl": "https://code.claude.com/docs/en/memory"
  },
  {
    "id": "ini-007",
    "level": "iniciante",
    "category": "negocio",
    "statement": "Times podem usar o Claude Code para tarefas como corrigir testes que falham, revisar código e escrever mensagens de commit.",
    "answer": true,
    "explanation": "Além de escrever funcionalidades, o Claude Code ajuda em tarefas recorrentes do dia a dia de engenharia, o que libera tempo do time para trabalho de maior valor.",
    "sourceUrl": "https://code.claude.com/docs/en/common-workflows"
  },
  {
    "id": "ini-008",
    "level": "iniciante",
    "category": "boas-praticas",
    "statement": "Como o Claude Code age de forma autônoma, não é necessário revisar as mudanças que ele faz antes de colocá-las em produção.",
    "answer": false,
    "explanation": "Autonomia não substitui revisão: o código gerado pode conter erros. A boa prática é revisar diffs, rodar testes e manter o processo normal de code review antes de publicar.",
    "sourceUrl": "https://www.anthropic.com/engineering/claude-code-best-practices"
  },
  {
    "id": "ini-009",
    "level": "iniciante",
    "category": "negocio",
    "statement": "Para usar o Claude Code é preciso uma assinatura paga do Claude (como Pro ou Max) ou uma conta com créditos de API.",
    "answer": true,
    "explanation": "O Claude Code está incluído em planos pagos do Claude (individuais e corporativos) e também pode ser usado com faturamento por uso via API. Consulte os planos atuais antes de decidir.",
    "sourceUrl": "https://code.claude.com/docs/en/overview"
  },
  {
    "id": "ini-010",
    "level": "iniciante",
    "category": "fundamentos",
    "statement": "Apertar Esc durante uma tarefa interrompe o Claude e apaga toda a conversa da sessão.",
    "answer": false,
    "explanation": "Esc apenas interrompe o que o Claude está fazendo; o histórico continua lá e você pode redirecioná-lo com uma nova instrução. Para limpar o contexto existe o comando /clear.",
    "sourceUrl": "https://code.claude.com/docs/en/interactive-mode"
  }
]
```

## A.2 `content/questions/intermediario.json`

```json
[
  {
    "id": "int-001",
    "level": "intermediario",
    "category": "configuracao",
    "statement": "O comando /init analisa o projeto e gera um arquivo CLAUDE.md inicial.",
    "answer": true,
    "explanation": "O /init examina a base de código e cria um CLAUDE.md com informações como comandos de build, teste e estrutura. Depois você pode refinar o arquivo à mão.",
    "sourceUrl": "https://code.claude.com/docs/en/memory"
  },
  {
    "id": "int-002",
    "level": "intermediario",
    "category": "configuracao",
    "statement": "O arquivo .claude/settings.local.json é feito para ser versionado no Git e compartilhado com todo o time.",
    "answer": false,
    "explanation": "O settings.local.json guarda preferências pessoais do projeto e não deve ser versionado. Para configurações compartilhadas com o time usa-se o .claude/settings.json.",
    "sourceUrl": "https://code.claude.com/docs/en/settings"
  },
  {
    "id": "int-003",
    "level": "intermediario",
    "category": "boas-praticas",
    "statement": "O modo de planejamento (plan mode) faz o Claude analisar e propor um plano sem editar arquivos, e pode ser ativado com Shift+Tab.",
    "answer": true,
    "explanation": "No plan mode o Claude só lê e analisa, sem alterar nada, até você aprovar o plano. Shift+Tab alterna entre os modos de permissão, incluindo o de planejamento.",
    "sourceUrl": "https://code.claude.com/docs/en/common-workflows"
  },
  {
    "id": "int-004",
    "level": "intermediario",
    "category": "fundamentos",
    "statement": "O comando /compact apaga todo o histórico da conversa sem guardar nenhum resumo.",
    "answer": false,
    "explanation": "O /compact resume a conversa para liberar espaço no contexto, mantendo o essencial (você pode até dizer o que preservar). Quem descarta o histórico é o /clear.",
    "sourceUrl": "https://code.claude.com/docs/en/slash-commands"
  },
  {
    "id": "int-005",
    "level": "intermediario",
    "category": "configuracao",
    "statement": "Regras de permissão como \"Bash(npm run test:*)\" nas configurações permitem liberar comandos específicos sem aprovar cada execução.",
    "answer": true,
    "explanation": "As listas allow/deny do settings.json aceitam regras por ferramenta e padrão de comando. Assim você libera o que é seguro e repetitivo e mantém a aprovação para o resto.",
    "sourceUrl": "https://code.claude.com/docs/en/iam"
  },
  {
    "id": "int-006",
    "level": "intermediario",
    "category": "fundamentos",
    "statement": "Digitar @ seguido do caminho de um arquivo permite referenciá-lo diretamente no prompt.",
    "answer": true,
    "explanation": "A menção com @ inclui o arquivo (ou pasta) no contexto da mensagem, evitando que o Claude precise procurá-lo e deixando o pedido mais preciso.",
    "sourceUrl": "https://code.claude.com/docs/en/common-workflows"
  },
  {
    "id": "int-007",
    "level": "intermediario",
    "category": "boas-praticas",
    "statement": "Para tarefas grandes, a recomendação é pedir tudo em um único prompt longo e evitar dividir o trabalho em etapas.",
    "answer": false,
    "explanation": "Para tarefas grandes, funciona melhor explorar primeiro, planejar e só então implementar, em etapas verificáveis. Isso reduz retrabalho e mantém o contexto focado.",
    "sourceUrl": "https://www.anthropic.com/engineering/claude-code-best-practices"
  },
  {
    "id": "int-008",
    "level": "intermediario",
    "category": "configuracao",
    "statement": "Um CLAUDE.md em ~/.claude/CLAUDE.md vale como memória pessoal para todos os seus projetos.",
    "answer": true,
    "explanation": "A memória do usuário fica em ~/.claude/CLAUDE.md e é carregada em todos os projetos, sendo ideal para preferências pessoais. O CLAUDE.md do repositório guarda o que é do projeto.",
    "sourceUrl": "https://code.claude.com/docs/en/memory"
  },
  {
    "id": "int-009",
    "level": "intermediario",
    "category": "boas-praticas",
    "statement": "Pedir para o Claude escrever testes e iterar até que passem é uma forma eficaz de dar a ele um alvo verificável.",
    "answer": true,
    "explanation": "Com um critério objetivo, como testes passando, o Claude consegue checar o próprio trabalho e corrigir o rumo sozinho, o que costuma gerar resultados melhores.",
    "sourceUrl": "https://www.anthropic.com/engineering/claude-code-best-practices"
  },
  {
    "id": "int-010",
    "level": "intermediario",
    "category": "configuracao",
    "statement": "Comandos de barra personalizados só podem ser criados pela Anthropic; usuários não conseguem criar os seus.",
    "answer": false,
    "explanation": "Você pode criar comandos próprios com arquivos Markdown no projeto ou na sua pasta de usuário, transformando prompts recorrentes em atalhos reutilizáveis pelo time.",
    "sourceUrl": "https://code.claude.com/docs/en/slash-commands"
  }
]
```

## A.3 `content/questions/avancado.json`

```json
[
  {
    "id": "adv-001",
    "level": "avancado",
    "category": "hooks",
    "statement": "Hooks são comandos executados automaticamente pelo Claude Code em eventos do ciclo de vida, como antes ou depois do uso de uma ferramenta.",
    "answer": true,
    "explanation": "Hooks são configurados nas settings e disparam em eventos como PreToolUse, PostToolUse, UserPromptSubmit e Stop. Como quem os executa é o Claude Code, o comportamento é determinístico.",
    "sourceUrl": "https://code.claude.com/docs/en/hooks"
  },
  {
    "id": "adv-002",
    "level": "avancado",
    "category": "hooks",
    "statement": "Em um hook PreToolUse, sair com código 2 bloqueia a chamada da ferramenta e envia o stderr de volta ao Claude.",
    "answer": true,
    "explanation": "O código de saída 2 é o sinal de bloqueio: a ferramenta não é executada e o texto de stderr chega ao Claude como feedback. O código 0 deixa seguir; outros códigos são erros que não bloqueiam.",
    "sourceUrl": "https://code.claude.com/docs/en/hooks"
  },
  {
    "id": "adv-003",
    "level": "avancado",
    "category": "hooks",
    "statement": "Hooks são instruções em linguagem natural que o modelo pode decidir ignorar.",
    "answer": false,
    "explanation": "Hooks são executados pelo próprio Claude Code, não interpretados pelo modelo. Por isso garantem que algo sempre aconteça, ao contrário de uma instrução no CLAUDE.md, que é uma orientação.",
    "sourceUrl": "https://code.claude.com/docs/en/hooks-guide"
  },
  {
    "id": "adv-004",
    "level": "avancado",
    "category": "subagents",
    "statement": "Subagents são definidos em arquivos Markdown com frontmatter YAML, como em .claude/agents/, e cada um trabalha com sua própria janela de contexto.",
    "answer": true,
    "explanation": "Cada subagent tem prompt de sistema, ferramentas e contexto próprios. Isso permite delegar tarefas especializadas sem poluir o contexto da conversa principal.",
    "sourceUrl": "https://code.claude.com/docs/en/sub-agents"
  },
  {
    "id": "adv-005",
    "level": "avancado",
    "category": "subagents",
    "statement": "Um subagent sempre tem acesso às mesmas ferramentas do agente principal; não é possível restringi-las.",
    "answer": false,
    "explanation": "O campo tools no frontmatter do subagent define quais ferramentas ele pode usar. Restringir ferramentas é uma boa prática de segurança e de foco, como um revisor que só lê arquivos.",
    "sourceUrl": "https://code.claude.com/docs/en/sub-agents"
  },
  {
    "id": "adv-006",
    "level": "avancado",
    "category": "mcp",
    "statement": "O MCP (Model Context Protocol) é um protocolo aberto que conecta o Claude Code a ferramentas e fontes de dados externas, como bancos, issue trackers e APIs.",
    "answer": true,
    "explanation": "Com servidores MCP, o Claude Code ganha novas ferramentas, por exemplo consultar um banco, ler tickets ou acessar documentação interna, sem precisar de integrações específicas.",
    "sourceUrl": "https://code.claude.com/docs/en/mcp"
  },
  {
    "id": "adv-007",
    "level": "avancado",
    "category": "mcp",
    "statement": "Um servidor MCP no escopo de projeto fica no arquivo .mcp.json na raiz do repositório e pode ser compartilhado com o time pelo Git.",
    "answer": true,
    "explanation": "O escopo de projeto grava a configuração em .mcp.json, que pode ser versionado. Os escopos local e de usuário guardam a configuração só para você.",
    "sourceUrl": "https://code.claude.com/docs/en/mcp"
  },
  {
    "id": "adv-008",
    "level": "avancado",
    "category": "skills",
    "statement": "O Claude carrega o conteúdo completo de todas as skills disponíveis em todas as sessões, mesmo quando não são relevantes.",
    "answer": false,
    "explanation": "De início, só o nome e a descrição de cada skill entram no contexto. O conteúdo completo do SKILL.md é carregado apenas quando a skill é relevante para a tarefa, o que economiza contexto.",
    "sourceUrl": "https://code.claude.com/docs/en/skills"
  },
  {
    "id": "adv-009",
    "level": "avancado",
    "category": "configuracao",
    "statement": "O modo não interativo (claude -p \"prompt\") exige uma sessão interativa aberta no terminal para funcionar.",
    "answer": false,
    "explanation": "Com a flag -p o Claude Code executa o prompt, imprime o resultado e encerra, sem sessão interativa. Por isso ele serve para scripts, pipelines de CI e automações.",
    "sourceUrl": "https://code.claude.com/docs/en/headless"
  },
  {
    "id": "adv-010",
    "level": "avancado",
    "category": "boas-praticas",
    "statement": "Para garantir que algo aconteça sempre, como rodar o formatador após cada edição, um hook é mais confiável do que só pedir isso no CLAUDE.md.",
    "answer": true,
    "explanation": "Instruções no CLAUDE.md orientam o modelo, mas podem não ser seguidas em todos os casos. Um hook PostToolUse roda o formatador automaticamente, sempre.",
    "sourceUrl": "https://code.claude.com/docs/en/hooks-guide"
  }
]
```

**Distribuição do anexo:**

| Nível | Perguntas | Verdadeiras / Falsas | Categorias |
|---|---|---|---|
| Iniciante | 10 | 5 / 5 | fundamentos 5, negocio 4, boas-praticas 1 |
| Intermediário | 10 | 6 / 4 | configuracao 5, boas-praticas 3, fundamentos 2 |
| Avançado | 10 | 6 / 4 | hooks 3, subagents 2, mcp 2, skills 1, configuracao 1, boas-praticas 1 |
