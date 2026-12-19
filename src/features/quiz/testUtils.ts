// Fábricas para os testes do motor do quiz.
import type { AnswerRecord, Category, Level, Question } from './types';

export function makeQuestion(n: number, overrides: Partial<Question> = {}): Question {
  return {
    id: `ini-${String(n).padStart(3, '0')}`,
    level: 'iniciante' as Level,
    category: 'fundamentos',
    statement: `Afirmação ${n}`,
    answer: n % 2 === 0,
    explanation: `Explicação da afirmação ${n}.`,
    sourceUrl: 'https://code.claude.com/docs/en/overview',
    ...overrides,
  };
}

export function makeQuestions(count: number): Question[] {
  return Array.from({ length: count }, (_, i) => makeQuestion(i + 1));
}

export function makeAnswer(correct: boolean, category: Category = 'fundamentos'): AnswerRecord {
  return { questionId: 'ini-001', category, given: true, correct, timedOut: false, timeMs: 1000 };
}

/** `correct` acertos seguidos de erros até completar `total`. */
export function makeAnswers(correct: number, total: number): AnswerRecord[] {
  return Array.from({ length: total }, (_, i) => makeAnswer(i < correct));
}
