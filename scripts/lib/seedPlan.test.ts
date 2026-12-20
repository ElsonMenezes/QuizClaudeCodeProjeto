import type { QuestionContent } from '../../src/lib/schemas.ts';
import { planSeed } from './seedPlan.ts';

const NOW = '2026-12-19T12:00:00.000Z';

function q(id: string, active = true): QuestionContent {
  return {
    id,
    level: 'iniciante',
    category: 'fundamentos',
    statement: 'Uma afirmação de teste.',
    answer: true,
    explanation: 'Uma explicação de teste suficiente.',
    sourceUrl: 'https://code.claude.com/docs/en/overview',
    active,
  };
}

describe('planSeed (PRD §9.5, CA-09)', () => {
  it('banco vazio: insere tudo em snake_case', () => {
    const plan = planSeed([q('ini-001'), q('ini-002')], [], NOW);
    expect(plan.inserted).toEqual(['ini-001', 'ini-002']);
    expect(plan.updated).toEqual([]);
    expect(plan.deactivate).toEqual([]);
    expect(plan.upserts[0]).toEqual({
      id: 'ini-001',
      level: 'iniciante',
      category: 'fundamentos',
      statement: 'Uma afirmação de teste.',
      answer: true,
      explanation: 'Uma explicação de teste suficiente.',
      source_url: 'https://code.claude.com/docs/en/overview',
      active: true,
      updated_at: NOW,
    });
  });

  it('rodar de novo não insere nada: só atualiza (idempotente)', () => {
    const content = [q('ini-001'), q('ini-002')];
    const plan = planSeed(
      content,
      [
        { id: 'ini-001', active: true },
        { id: 'ini-002', active: true },
      ],
      NOW,
    );
    expect(plan.inserted).toEqual([]);
    expect(plan.updated).toEqual(['ini-001', 'ini-002']);
    expect(plan.upserts.map((r) => r.id)).toEqual(['ini-001', 'ini-002']);
  });

  it('pergunta removida do JSON é desativada, nunca apagada', () => {
    const plan = planSeed(
      [q('ini-001')],
      [
        { id: 'ini-001', active: true },
        { id: 'ini-002', active: true },
        { id: 'ini-003', active: false },
      ],
      NOW,
    );
    expect(plan.deactivate).toEqual(['ini-002']);
  });

  it('active: false no JSON é enviado no upsert', () => {
    const plan = planSeed([q('ini-001', false)], [], NOW);
    expect(plan.upserts[0]?.active).toBe(false);
  });
});
