// Schemas Zod únicos para o JSON de conteúdo, as linhas do Supabase e o localStorage (PRD §6, §8).
// Importações com extensão `.ts` porque este arquivo também roda em scripts Node (tsx).
import { z } from 'zod';

import {
  CATEGORIES,
  LEVEL_ID_PREFIX,
  LEVELS,
  TIMER_MODES,
  type AnswerRecord,
  type QuizResult,
} from '../features/quiz/types.ts';

export const LevelSchema = z.enum(LEVELS, {
  error: `nível inválido; use um de: ${LEVELS.join(', ')}`,
});
export const CategorySchema = z.enum(CATEGORIES, {
  error: `categoria inválida; use uma de: ${CATEGORIES.join(', ')}`,
});

export const QUESTION_ID_PATTERN = /^(ini|int|adv)-\d{3}$/;

/** Pergunta no formato do JSON de conteúdo (PRD §8.1). */
export const QuestionContentSchema = z
  .object({
    id: z.string().regex(QUESTION_ID_PATTERN, 'id deve seguir o padrão ini|int|adv-000'),
    level: LevelSchema,
    category: CategorySchema,
    statement: z
      .string()
      .min(10, 'statement deve ter de 10 a 220 caracteres')
      .max(220, 'statement deve ter de 10 a 220 caracteres'),
    answer: z.boolean(),
    explanation: z
      .string()
      .min(20, 'explanation deve ter de 20 a 600 caracteres')
      .max(600, 'explanation deve ter de 20 a 600 caracteres'),
    sourceUrl: z.url({ protocol: /^https$/, error: 'sourceUrl deve ser uma URL https://' }),
    active: z.boolean().default(true),
  })
  .strict()
  .superRefine((q, ctx) => {
    if (QUESTION_ID_PATTERN.test(q.id) && !q.id.startsWith(`${LEVEL_ID_PREFIX[q.level]}-`)) {
      ctx.addIssue({
        code: 'custom',
        path: ['id'],
        message: `o prefixo do id deve ser "${LEVEL_ID_PREFIX[q.level]}-" para o nível ${q.level}`,
      });
    }
  });

export type QuestionContent = z.infer<typeof QuestionContentSchema>;

export const QuestionFileSchema = z.array(z.unknown());

// ---------------------------------------------------------------------------
// Partidas (fila offline no localStorage e payload do Supabase — PRD §8.2–8.4)

export const TimerModeSchema = z.enum(TIMER_MODES);
export const ThemeSchema = z.enum(['system', 'light', 'dark']);
export type Theme = z.infer<typeof ThemeSchema>;

export const AnswerRecordSchema = z.object({
  questionId: z.string().regex(QUESTION_ID_PATTERN),
  category: CategorySchema,
  given: z.boolean().nullable(),
  correct: z.boolean(),
  timedOut: z.boolean(),
  timeMs: z.int().min(0),
}) satisfies z.ZodType<AnswerRecord>;

export const QuizResultSchema = z
  .object({
    clientAttemptId: z.uuid(),
    level: LevelSchema,
    total: z.int().min(1).max(50),
    correct: z.int().min(0),
    scorePct: z.int().min(0).max(100),
    passed: z.boolean(),
    timerMode: TimerModeSchema,
    durationMs: z.int().min(0),
    answers: z.array(AnswerRecordSchema),
    playedAt: z.iso.datetime(),
  })
  .refine((r) => r.correct <= r.total, { message: 'correct deve ser ≤ total', path: ['correct'] })
  .refine((r) => r.answers.length === r.total, {
    message: 'answers deve ter `total` itens',
    path: ['answers'],
  }) satisfies z.ZodType<QuizResult>;

// ---------------------------------------------------------------------------
// localStorage (chave única `ccquiz:v1` — PRD §8.4)

export const MAX_PENDING_ATTEMPTS = 50;

const LevelProgressSchema = z.object({
  unlocked: z.boolean(),
  bestScorePct: z.int().min(0).max(100).nullable(),
  plays: z.int().min(0),
});

export const StoredStateSchema = z.object({
  version: z.literal(1),
  progress: z.object({
    iniciante: LevelProgressSchema,
    intermediario: LevelProgressSchema,
    avancado: LevelProgressSchema,
  }),
  settings: z.object({ timerMode: TimerModeSchema, theme: ThemeSchema }),
  // Fila limitada: guarda só as mais recentes.
  pendingAttempts: z.array(QuizResultSchema).transform((list) => list.slice(-MAX_PENDING_ATTEMPTS)),
});

export type StoredState = z.infer<typeof StoredStateSchema>;
