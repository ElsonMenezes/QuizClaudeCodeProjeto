// Tipos do domínio do quiz (PRD §8.3). Sem React e sem I/O.

export const LEVELS = ['iniciante', 'intermediario', 'avancado'] as const;
export type Level = (typeof LEVELS)[number];

export const CATEGORIES = [
  'fundamentos',
  'negocio',
  'configuracao',
  'hooks',
  'subagents',
  'mcp',
  'skills',
  'boas-praticas',
] as const;
export type Category = (typeof CATEGORIES)[number];

export const TIMER_MODES = ['normal', 'estendido', 'desligado'] as const;
export type TimerMode = (typeof TIMER_MODES)[number];

/** Tempo por pergunta em cada modo (RN-08); `null` = sem cronômetro. */
export const TIMER_DURATION_MS = {
  normal: 20_000,
  estendido: 40_000,
  desligado: null,
} as const satisfies Record<TimerMode, number | null>;

/** Prefixo do id de cada nível (ex.: `ini-001`). */
export const LEVEL_ID_PREFIX = {
  iniciante: 'ini',
  intermediario: 'int',
  avancado: 'adv',
} as const satisfies Record<Level, string>;

export interface Question {
  id: string;
  level: Level;
  category: Category;
  statement: string;
  answer: boolean;
  explanation: string;
  sourceUrl: string;
}

export interface AnswerRecord {
  questionId: string;
  category: Category;
  /** `null` quando o tempo se esgota. */
  given: boolean | null;
  correct: boolean;
  timedOut: boolean;
  timeMs: number;
}

export interface QuizResult {
  clientAttemptId: string;
  level: Level;
  total: number;
  correct: number;
  scorePct: number;
  passed: boolean;
  timerMode: TimerMode;
  durationMs: number;
  answers: AnswerRecord[];
  /** ISO 8601, horário de conclusão no cliente. */
  playedAt: string;
}
