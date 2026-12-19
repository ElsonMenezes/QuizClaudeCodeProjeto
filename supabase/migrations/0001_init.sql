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
