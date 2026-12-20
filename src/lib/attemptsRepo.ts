// Gravação das partidas concluídas (PRD §9.3, RF-09). Nunca bloqueia a UI.
// Falha de rede ou de sessão → a partida vai para a fila `pendingAttempts` no localStorage.
// `client_attempt_id` duplicado (Postgres 23505) conta como sucesso: o reenvio é idempotente.
// O mapeamento camelCase → snake_case fica aqui.
import type { QuizResult } from '../features/quiz/types';
import { loadState, updateState } from './storage';
import { ensureAnonymousSession, getSupabase, isSupabaseConfigured } from './supabase';

const UNIQUE_VIOLATION = '23505';

export type SaveOutcome = 'saved' | 'queued' | 'disabled';

/** Linha de `quiz_attempts`, sem `user_id` (vem do default `auth.uid()`). */
export function toAttemptRow(result: QuizResult) {
  return {
    client_attempt_id: result.clientAttemptId,
    level: result.level,
    total: result.total,
    correct: result.correct,
    score_pct: result.scorePct,
    passed: result.passed,
    timer_mode: result.timerMode,
    duration_ms: result.durationMs,
    answers: result.answers,
    played_at: result.playedAt,
  };
}

async function insertRemote(result: QuizResult): Promise<boolean> {
  try {
    const supabase = await getSupabase();
    if (!supabase) return false;
    if (!(await ensureAnonymousSession())) return false;
    const { error } = await supabase.from('quiz_attempts').insert(toAttemptRow(result));
    return !error || error.code === UNIQUE_VIOLATION;
  } catch {
    return false;
  }
}

function enqueue(result: QuizResult) {
  updateState((s) => ({
    ...s,
    pendingAttempts: [
      ...s.pendingAttempts.filter((p) => p.clientAttemptId !== result.clientAttemptId),
      result,
    ],
  }));
}

/** Grava a partida; se não der, coloca na fila. Sem Supabase configurado, não faz nada. */
export async function save(result: QuizResult): Promise<SaveOutcome> {
  if (!isSupabaseConfigured()) return 'disabled';
  if (await insertRemote(result)) return 'saved';
  enqueue(result);
  return 'queued';
}

let flushing: Promise<number> | null = null;

/**
 * Reenvia a fila em ordem e remove os itens enviados. Para no primeiro erro (provavelmente ainda
 * offline). Chamadas simultâneas compartilham a mesma execução. Devolve quantos foram enviados.
 */
export function flushPending(): Promise<number> {
  if (flushing) return flushing;
  const run = sendQueue();
  flushing = run;
  // Limpa depois de terminar. Com `finally` dentro de sendQueue, uma fila vazia (que termina sem
  // nenhum await) limparia antes da atribuição acima e travaria os reenvios seguintes.
  void run.finally(() => {
    if (flushing === run) flushing = null;
  });
  return run;
}

async function sendQueue(): Promise<number> {
  if (!isSupabaseConfigured()) return 0;
  const queue = loadState().pendingAttempts;
  const sent = new Set<string>();
  for (const result of queue) {
    if (!(await insertRemote(result))) break;
    sent.add(result.clientAttemptId);
  }
  if (sent.size > 0) {
    // Relê o estado: partidas enfileiradas durante o envio são mantidas.
    updateState((s) => ({
      ...s,
      pendingAttempts: s.pendingAttempts.filter((p) => !sent.has(p.clientAttemptId)),
    }));
  }
  return sent.size;
}

/** Na inicialização: sessão anônima, depois envio da fila; de novo a cada evento `online`. */
export function startAttemptsSync(): () => void {
  if (!isSupabaseConfigured()) return () => {};
  void ensureAnonymousSession().then(() => flushPending());
  const onOnline = () => void flushPending();
  window.addEventListener('online', onOnline);
  return () => window.removeEventListener('online', onOnline);
}
