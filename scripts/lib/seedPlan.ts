// Plano do seed (PRD §9.5), puro e testável: o que fazer upsert e o que desativar.
import type { QuestionContent } from '../../src/lib/schemas.ts';

export interface ExistingRow {
  id: string;
  active: boolean;
}

export interface QuestionRow {
  id: string;
  level: string;
  category: string;
  statement: string;
  answer: boolean;
  explanation: string;
  source_url: string;
  active: boolean;
  updated_at: string;
}

export interface SeedPlan {
  upserts: QuestionRow[];
  inserted: string[];
  updated: string[];
  /** Estão no banco, ativas, e não estão mais no JSON: viram `active = false`. Nunca apagadas. */
  deactivate: string[];
}

export function toQuestionRow(q: QuestionContent, now: string): QuestionRow {
  return {
    id: q.id,
    level: q.level,
    category: q.category,
    statement: q.statement,
    answer: q.answer,
    explanation: q.explanation,
    source_url: q.sourceUrl,
    active: q.active,
    updated_at: now,
  };
}

export function planSeed(
  content: readonly QuestionContent[],
  existing: readonly ExistingRow[],
  now: string,
): SeedPlan {
  const existingIds = new Set(existing.map((r) => r.id));
  const contentIds = new Set(content.map((q) => q.id));
  return {
    upserts: content.map((q) => toQuestionRow(q, now)),
    inserted: content.filter((q) => !existingIds.has(q.id)).map((q) => q.id),
    updated: content.filter((q) => existingIds.has(q.id)).map((q) => q.id),
    deactivate: existing.filter((r) => r.active && !contentIds.has(r.id)).map((r) => r.id),
  };
}
