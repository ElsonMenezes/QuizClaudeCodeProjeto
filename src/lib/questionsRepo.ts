// Acesso às perguntas. A UI nunca lê o Supabase nem o JSON diretamente (PRD §7).
// Fase 3: só o fallback embutido. A Fase 5 acrescenta o Supabase com timeout e cache (PRD §9.2).
import { getBundledByLevel } from '../content/bundledQuestions';
import type { Level, Question } from '../features/quiz/types';

export async function getActiveByLevel(level: Level): Promise<Question[]> {
  return getBundledByLevel(level);
}
