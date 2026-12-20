// Nota, aprovação e desempenho por categoria (RN-04, RN-05, RN-06, RF-05).
import {
  CATEGORIES,
  type AnswerRecord,
  type Category,
  type Level,
  type QuizResult,
  type TimerMode,
} from './types';

export const PASS_THRESHOLD = 70;
export const EXCELLENT_THRESHOLD = 90;

/** Nota de 0 a 100 = `Math.round(acertos / total * 100)` (RN-05). */
export function scorePct(correct: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((correct / total) * 100);
}

export function isPassed(score: number): boolean {
  return score >= PASS_THRESHOLD;
}

/** Faixa da mensagem do resultado (RF-05). */
export type ResultBand = 'excelente' | 'aprovado' | 'reprovado';

export function resultBand(score: number): ResultBand {
  if (score >= EXCELLENT_THRESHOLD) return 'excelente';
  if (isPassed(score)) return 'aprovado';
  return 'reprovado';
}

export interface CategoryScore {
  category: Category;
  correct: number;
  total: number;
}

/** Acertos/total por categoria presente na partida, na ordem da RN-14. */
export function categoryBreakdown(answers: readonly AnswerRecord[]): CategoryScore[] {
  return CATEGORIES.flatMap((category) => {
    const inCategory = answers.filter((a) => a.category === category);
    if (inCategory.length === 0) return [];
    return [
      { category, total: inCategory.length, correct: inCategory.filter((a) => a.correct).length },
    ];
  });
}

export interface BuildResultInput {
  clientAttemptId: string;
  level: Level;
  timerMode: TimerMode;
  answers: readonly AnswerRecord[];
  durationMs: number;
  playedAt: string;
}

export function buildResult(input: BuildResultInput): QuizResult {
  const total = input.answers.length;
  const correct = input.answers.filter((a) => a.correct).length;
  const score = scorePct(correct, total);
  return {
    clientAttemptId: input.clientAttemptId,
    level: input.level,
    total,
    correct,
    scorePct: score,
    passed: isPassed(score),
    timerMode: input.timerMode,
    durationMs: Math.max(0, Math.round(input.durationMs)),
    answers: [...input.answers],
    playedAt: input.playedAt,
  };
}
