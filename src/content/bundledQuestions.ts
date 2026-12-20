// Cópia das perguntas embutida no bundle: fallback quando o Supabase falha (RF-08, PRD §9.2).
// O conteúdo é validado por `npm run content:validate` e pelos testes; aqui, por segurança,
// itens inválidos são descartados com aviso em vez de derrubar o app.
import avancado from '../../content/questions/avancado.json';
import iniciante from '../../content/questions/iniciante.json';
import intermediario from '../../content/questions/intermediario.json';
import type { Level, Question } from '../features/quiz/types';
import { QuestionContentSchema } from '../lib/schemas';

export function toActiveQuestions(raw: readonly unknown[]): Question[] {
  const out: Question[] = [];
  for (const item of raw) {
    const result = QuestionContentSchema.safeParse(item);
    if (!result.success) {
      console.warn('[bundledQuestions] pergunta inválida descartada', item, result.error.issues);
      continue;
    }
    const { active, ...question } = result.data;
    if (active) out.push(question);
  }
  return out;
}

export const bundledQuestions: readonly Question[] = toActiveQuestions([
  ...iniciante,
  ...intermediario,
  ...avancado,
]);

export function getBundledByLevel(level: Level): Question[] {
  return bundledQuestions.filter((q) => q.level === level);
}
