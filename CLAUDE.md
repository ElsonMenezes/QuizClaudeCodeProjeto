# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project status

`prd.md` is the approved spec for **Quiz Claude Code**: a free, Portuguese (pt-BR) true/false quiz web app about Claude Code, with 3 levels (`iniciante`, `intermediario`, `avancado`). It is the source of truth. Where it says "DEVE" the rule is mandatory; "PODE" is optional. Build in the phase order of PRD §14 (0 Setup → 7 Deploy); each phase must end with lint, typecheck and tests passing. Update this file as the real code lands.

**Done:** Phases 0–5 (setup, content, engine, screens, persistence + settings, Supabase code). **Next:** Phase 6 (share, SEO, a11y review, security headers, Playwright E2E). The real Supabase project (ref `mopeyuyfoyjbuwynfemb`) is set up: `.env.local` filled, Anonymous Sign-Ins on, migration `0001_init.sql` applied (via the SQL Editor, so the CLI migration history isn't recorded; run `npx supabase link` + `migration repair` before a future `db push`), seeded with 30 questions.

Supabase notes: `supabase/config.jsonc` (the newer CLI writes `.jsonc`, not the `config.toml` the PRD mentions; anonymous sign-ins are enabled for the local stack) and `supabase/migrations/0001_init.sql` (verbatim from PRD §8.2). `src/lib/supabase.ts` loads the SDK with a dynamic `import()`; it becomes a separate chunk of about 57 KB gzip, and with no `VITE_SUPABASE_*` it's dropped from the build entirely. `getSupabase()` returns `null` when unconfigured or invalid. `ensureAnonymousSession()` memoizes success only. `startAttemptsSync()` in `main.tsx` signs in, then flushes the queue, and flushes again on `online`. `attemptsRepo.save` is fire-and-forget from `QuizPage`; it does nothing (no queue) when Supabase isn't configured. `flushPending` shares one in-flight run, and clears it via `.finally` *after* assignment: an empty queue resolves with no `await`, so clearing inside the function would leave it stuck. A regression test covers this. Repo tests use `src/test/fakeSupabase.ts`; `vite.config.ts` forces empty `VITE_SUPABASE_*` in tests so they never reach a real project. The seed's pure logic is `scripts/lib/seedPlan.ts` (tested); file reading is shared in `scripts/lib/readContent.ts`.

Persistence notes: `src/lib/storage.ts` (`loadState`, `saveState`, `updateState`) owns the `ccquiz:v1` key; always write through `updateState` (read-modify-write of the whole object) so progress, settings and the Phase 5 `pendingAttempts` queue never overwrite each other. `StoredStateSchema`, `QuizResultSchema` and `AnswerRecordSchema` live in `schemas.ts`. The provider loads from storage once and saves synchronously inside each action. The theme is applied by `useApplyTheme` and also by an inline script in `index.html` that prevents a light flash; keep both in sync. The quiz keyboard handler ignores keys while any `dialog[open]` exists.

Screens notes: global state (progress, settings, `lastGame` for `/resultado`) is a React context in `src/state/` (`appState.ts` holds the context and `useAppState`; `AppStateProvider.tsx` holds the provider, which takes `initialProgress`/`initialSettings` for tests). It is in-memory until Phase 4 adds localStorage. `questionsRepo.getActiveByLevel` returns only bundled questions until Phase 5. `QuizPage` wires the reducer, timer, V/F/Enter shortcuts (Enter on a button or link is left to the native click, so it never advances twice) and focus management; it calls `completeGame` once on `finished` (guarded by a ref because of StrictMode). The timer also pauses while the exit dialog is open. Dialogs use native `<dialog>` + `showModal()` (polyfilled for jsdom in `src/test/setup.ts`). UI tests render the whole app via `src/test/renderApp.tsx` (`renderApp`, `playGame`, `currentQuestion`); timer UI tests fake only `setInterval`, `clearInterval` and `Date`, so promises and `waitFor` keep working.

Bundle budget (RNF-01, ≤ 150 KB gzip of initial JS): about 117 KB after Phase 3. Load `@supabase/supabase-js` with a dynamic `import()` in Phase 5 so it stays out of the initial chunk; if that is still too much, consider `zod/mini`.

Quiz engine notes: `quizReducer` is pure and also has an `empty` state (level with no questions); out-of-order events return the same state (this enforces RN-10). It does not build the `QuizResult`: when the state turns `finished`, the page calls `buildResult` (scoring.ts) with a `crypto.randomUUID()` id and the timestamp, then `applyResult` (progression.ts), which returns `newlyUnlocked` and `completedTrack` for the result screen. `useTimer({ durationMs, running, resetKey, onExpire })` measures time even when `durationMs` is `null` (`desligado`); use `getElapsedMs()` in handlers for `timeMs`, pass `running: false` during feedback, and use the question id as `resetKey`. Durations are in `TIMER_DURATION_MS` (types.ts). Snapshot the timer mode at game start (RF-07). Test factories live in `src/features/quiz/testUtils.ts` (excluded from coverage).

Content layer: domain types and the `LEVELS`/`CATEGORIES`/`TIMER_MODES` constants live in `src/features/quiz/types.ts`; `src/lib/schemas.ts` has `QuestionContentSchema` (JSON format, includes `active`, default `true`); the set-level rules (duplicate ids, ≥ 10 active, 35–65% true) are the pure function `validateContent` in `src/lib/contentValidation.ts`, shared by `scripts/validate-content.ts` and tests. Files imported by Node scripts (`types.ts`, `schemas.ts`, `contentValidation.ts`) must use explicit `.ts` import extensions, because `tsconfig.node.json` uses `nodenext`. To retire a question, set `"active": false` in the JSON rather than deleting it, so its id is never reused.

## Stack

TypeScript 6 (strict + `noUncheckedIndexedAccess`), React 19 + Vite 8, React Router 8 (import from `react-router`, not `react-router-dom`), Tailwind CSS v4 (`@tailwindcss/vite`, configured in CSS via `@theme` in `src/styles/index.css`, `dark` class variant), Zod 4, Supabase (`@supabase/supabase-js`: Postgres + anonymous auth + RLS), Vitest 5 + Testing Library (jsdom, globals on, setup in `src/test/setup.ts`), Playwright (one E2E smoke test, not installed yet), ESLint 10 flat config + Prettier (with the Tailwind class-sorting plugin), deployed on Vercel. Fonts are self-hosted via `@fontsource-variable/inter` and `@fontsource-variable/jetbrains-mono`. Brand color tokens are `brand-*` (indigo) plus slate neutrals.

Dev environment is Windows/PowerShell, Node 22+. If `node`/`npm` aren't found, prepend `C:\Program Files\nodejs` to PATH. npm's `allowScripts` in `package.json` whitelists install scripts (currently only esbuild); approve new ones with `npm install-scripts approve <pkg>`. `.gitattributes` forces LF line endings.

`tsconfig.app.json` covers `src/`; `tsconfig.node.json` covers `vite.config.ts`, `playwright.config.ts`, `scripts/` and `tests/`.

## Commands

```
npm run dev               # vite, http://localhost:5173
npm run build             # tsc -b && vite build
npm test                  # vitest run
npm run test:coverage     # enforces 80% on src/features/quiz and src/lib
npm run format            # prettier --write .
npx vitest run src/features/quiz/scoring.test.ts   # single test file
npx vitest run -t "name"  # single test by name
npm run test:e2e          # playwright test
npm run lint              # eslint .
npm run typecheck         # tsc -b --noEmit
npm run content:validate  # tsx scripts/validate-content.ts
npm run db:seed           # tsx scripts/seed.ts (local only, uses service_role)
```

Supabase schema: `supabase/migrations/0001_init.sql` (SQL given verbatim in PRD §8.2), applied with `npx supabase db push`.

## Architecture

- **Pure quiz engine** in `src/features/quiz/` (`draw.ts` Fisher–Yates with injectable RNG, `scoring.ts`, `progression.ts`, `quizReducer.ts` state machine `loading → answering ⇄ feedback → finished`, `useTimer.ts` pausable timer). No React (except the timer hook) and no I/O here; ≥ 80% coverage required for `features/quiz` and `lib`.
- **Data access only through repositories** in `src/lib/`: `questionsRepo` (Supabase select with a 5s timeout, Zod-validated rows, in-memory cache per level, falls back to the bundled JSON on error/timeout/empty) and `attemptsRepo` (insert into `quiz_attempts`; on failure, queue in localStorage; `flushPending()` on startup and on the `online` event; Postgres error `23505` counts as success, for idempotency via `client_attempt_id`). UI never calls Supabase directly. camelCase ↔ snake_case mapping happens **only** in these two repos.
- **Graceful degradation:** with missing `VITE_SUPABASE_*` env vars or Supabase down, the app must work fully from `src/content/bundledQuestions.ts` plus the offline queue. Saving never blocks the UI.
- **Questions content** lives in `content/questions/<level>.json` (the source of truth, initial 30 in the PRD annex) and is synced to Supabase by `db:seed` (upsert by id; questions removed from the JSON get `active = false`, never deleted). Validation rules: id `^(ini|int|adv)-\d{3}$` with prefix matching level, ids never reused, statement 10–220 chars, explanation 20–600, `https://` sourceUrl, ≥ 10 active per level, 35–65% `true` answers per level.
- **One Zod schema set** (`src/lib/schemas.ts`) validates content JSON, Supabase rows and localStorage. localStorage uses the single key `ccquiz:v1`; an invalid value is replaced by the default state.
- **All UI text** goes in `src/content/texts.ts`. No UI strings elsewhere.

## Key business rules

10 questions per game (or all active ones if fewer); score = `Math.round(correct / total * 100)`; pass at ≥ 70 permanently unlocks the next level; timer is 20s / 40s / off (`normal` / `estendido` / `desligado`), pauses during feedback, and every mode counts equally (WCAG 2.2.1); abandoned games are discarded. See PRD §5 (RN-01..14) and acceptance criteria §13.

## Security constraints

- `SUPABASE_SERVICE_ROLE_KEY` is used only by the local seed script. Never prefix it with `VITE_`, never put it in Vercel or the frontend.
- RLS on every table; the client only selects active questions and inserts/reads its own attempts.
- The footer must say the project is unofficial and not affiliated with Anthropic. Use the project's own branding, not Anthropic's logo or colors.
