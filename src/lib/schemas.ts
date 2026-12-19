// Schemas Zod únicos para o JSON de conteúdo, as linhas do Supabase e o localStorage (PRD §6, §8).
// Importações com extensão `.ts` porque este arquivo também roda em scripts Node (tsx).
import { z } from 'zod';

import { CATEGORIES, LEVEL_ID_PREFIX, LEVELS } from '../features/quiz/types.ts';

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
