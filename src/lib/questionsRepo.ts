// Acesso às perguntas (PRD §9.2). A UI nunca lê o Supabase nem o JSON diretamente (PRD §7).
// Supabase com timeout de 5s → linhas validadas com Zod → cache por nível. Em erro, timeout ou
// zero resultados, usa o JSON embutido (RF-08). O mapeamento snake_case → camelCase fica aqui.
import { getBundledByLevel } from '../content/bundledQuestions';
import type { Level, Question } from '../features/quiz/types';
import { QuestionContentSchema } from './schemas';
import { getSupabase } from './supabase';

export const QUESTIONS_TIMEOUT_MS = 5_000;

const COLUMNS = 'id, level, category, statement, answer, explanation, source_url';

const cache = new Map<Level, Question[]>();

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`timeout após ${ms}ms`)), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (err: unknown) => {
        clearTimeout(timer);
        reject(err instanceof Error ? err : new Error(String(err)));
      },
    );
  });
}

/** Converte uma linha do banco; devolve `null` (com aviso) se for inválida. */
export function rowToQuestion(row: unknown): Question | null {
  const r = (row ?? {}) as Record<string, unknown>;
  const parsed = QuestionContentSchema.safeParse({
    id: r.id,
    level: r.level,
    category: r.category,
    statement: r.statement,
    answer: r.answer,
    explanation: r.explanation,
    sourceUrl: r.source_url,
  });
  if (!parsed.success) {
    console.warn('[questionsRepo] linha inválida descartada', row, parsed.error.issues);
    return null;
  }
  const { active, ...question } = parsed.data;
  return question;
}

async function fetchRemote(level: Level): Promise<Question[] | null> {
  const supabase = await getSupabase();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('questions')
    .select(COLUMNS)
    .eq('level', level)
    .eq('active', true);
  if (error) throw new Error(error.message);
  return (data as unknown[]).flatMap((row) => {
    const q = rowToQuestion(row);
    // Defesa extra: só aceita perguntas do nível pedido.
    return q && q.level === level ? [q] : [];
  });
}

export async function getActiveByLevel(level: Level): Promise<Question[]> {
  const cached = cache.get(level);
  if (cached) return cached;

  let questions: Question[] | null = null;
  try {
    questions = await withTimeout(fetchRemote(level), QUESTIONS_TIMEOUT_MS);
  } catch (err) {
    console.warn('[questionsRepo] Supabase indisponível; usando o fallback local', err);
  }
  if (!questions || questions.length === 0) questions = getBundledByLevel(level);

  cache.set(level, questions);
  return questions;
}

/** Só para testes. */
export function clearQuestionsCache() {
  cache.clear();
}
