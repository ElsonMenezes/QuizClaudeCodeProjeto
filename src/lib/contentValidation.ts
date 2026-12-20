// Regras do banco de perguntas (PRD §8.1). Função pura: quem lê os arquivos é o chamador
// (scripts/validate-content.ts, scripts/seed.ts e os testes).
import { LEVELS, type Level } from '../features/quiz/types.ts';
import { QuestionContentSchema, QuestionFileSchema, type QuestionContent } from './schemas.ts';

export const MIN_ACTIVE_PER_LEVEL = 10;
export const TRUE_RATIO_MIN = 0.35;
export const TRUE_RATIO_MAX = 0.65;

export interface ContentReport {
  /** Mensagens legíveis; vazio quando tudo é válido. */
  errors: string[];
  /** Perguntas válidas (ativas e inativas) de todos os níveis. */
  questions: QuestionContent[];
}

const pct = (ratio: number) => `${Math.round(ratio * 100)}%`;

export function validateContent(files: Record<Level, unknown>): ContentReport {
  const errors: string[] = [];
  const questions: QuestionContent[] = [];
  const idLocations = new Map<string, string[]>();

  for (const level of LEVELS) {
    const file = `${level}.json`;
    const parsedFile = QuestionFileSchema.safeParse(files[level]);
    if (!parsedFile.success) {
      errors.push(`${file}: o conteúdo deve ser um array de perguntas`);
      continue;
    }

    const valid: QuestionContent[] = [];
    parsedFile.data.forEach((raw, index) => {
      const rawId = (raw as { id?: unknown } | null)?.id;
      const where = `${file}[${index}]${typeof rawId === 'string' ? ` (${rawId})` : ''}`;
      if (typeof rawId === 'string') {
        idLocations.set(rawId, [...(idLocations.get(rawId) ?? []), where]);
      }

      const result = QuestionContentSchema.safeParse(raw);
      if (!result.success) {
        for (const issue of result.error.issues) {
          const field = issue.path.length > 0 ? issue.path.join('.') : 'pergunta';
          errors.push(`${where} ${field}: ${issue.message}`);
        }
        return;
      }
      if (result.data.level !== level) {
        errors.push(`${where} level: "${result.data.level}" não corresponde ao arquivo ${file}`);
        return;
      }
      valid.push(result.data);
    });

    const active = valid.filter((q) => q.active);
    if (active.length < MIN_ACTIVE_PER_LEVEL) {
      errors.push(
        `${file}: ${active.length} perguntas ativas válidas; o mínimo é ${MIN_ACTIVE_PER_LEVEL}`,
      );
    }
    if (active.length > 0) {
      const ratio = active.filter((q) => q.answer).length / active.length;
      if (ratio < TRUE_RATIO_MIN || ratio > TRUE_RATIO_MAX) {
        errors.push(
          `${file}: ${pct(ratio)} das respostas ativas são "true"; ` +
            `o permitido é entre ${pct(TRUE_RATIO_MIN)} e ${pct(TRUE_RATIO_MAX)}`,
        );
      }
    }
    questions.push(...valid);
  }

  for (const [id, locations] of idLocations) {
    if (locations.length > 1) {
      errors.push(`id duplicado "${id}" em: ${locations.join(', ')}`);
    }
  }

  return { errors, questions };
}
