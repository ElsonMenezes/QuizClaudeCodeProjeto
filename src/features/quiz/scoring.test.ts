import { buildResult, categoryBreakdown, isPassed, resultBand, scorePct } from './scoring';
import { makeAnswer, makeAnswers } from './testUtils';

describe('scorePct', () => {
  it.each([
    [0, 10, 0],
    [7, 10, 70],
    [10, 10, 100],
    [1, 3, 33],
    [2, 3, 67],
    [5, 8, 63], // 62,5 arredonda para cima
  ])('%i de %i = %i', (correct, total, expected) => {
    expect(scorePct(correct, total)).toBe(expected);
  });

  it('total zero dá 0', () => {
    expect(scorePct(0, 0)).toBe(0);
  });
});

describe('aprovação (RN-06, CA-04)', () => {
  it('7/10 aprova e 6/10 reprova', () => {
    expect(isPassed(scorePct(7, 10))).toBe(true);
    expect(isPassed(scorePct(6, 10))).toBe(false);
  });

  it('a borda é exatamente 70', () => {
    expect(isPassed(70)).toBe(true);
    expect(isPassed(69)).toBe(false);
  });

  it('usa a nota arredondada (ex.: 9 de 13 = 69%, reprova)', () => {
    expect(scorePct(9, 13)).toBe(69);
    expect(isPassed(scorePct(9, 13))).toBe(false);
  });
});

describe('resultBand (RF-05)', () => {
  it.each([
    [100, 'excelente'],
    [90, 'excelente'],
    [89, 'aprovado'],
    [70, 'aprovado'],
    [69, 'reprovado'],
    [0, 'reprovado'],
  ] as const)('%i → %s', (score, band) => {
    expect(resultBand(score)).toBe(band);
  });
});

describe('categoryBreakdown', () => {
  it('agrupa por categoria na ordem da RN-14 e soma o total da partida (CA-04)', () => {
    const answers = [
      makeAnswer(true, 'mcp'),
      makeAnswer(false, 'hooks'),
      makeAnswer(true, 'hooks'),
      makeAnswer(true, 'fundamentos'),
      makeAnswer(false, 'mcp'),
    ];
    const breakdown = categoryBreakdown(answers);
    expect(breakdown).toEqual([
      { category: 'fundamentos', correct: 1, total: 1 },
      { category: 'hooks', correct: 1, total: 2 },
      { category: 'mcp', correct: 1, total: 2 },
    ]);
    expect(breakdown.reduce((s, c) => s + c.total, 0)).toBe(answers.length);
  });

  it('lista vazia não tem categorias', () => {
    expect(categoryBreakdown([])).toEqual([]);
  });
});

describe('buildResult', () => {
  const base = {
    clientAttemptId: '6f1c3c2e-0000-4000-8000-000000000000',
    level: 'intermediario' as const,
    timerMode: 'desligado' as const,
    durationMs: 12345.6,
    playedAt: '2026-12-19T12:00:00.000Z',
  };

  it('calcula total, acertos, nota e aprovação', () => {
    const result = buildResult({ ...base, answers: makeAnswers(7, 10) });
    expect(result).toMatchObject({
      ...base,
      durationMs: 12346,
      total: 10,
      correct: 7,
      scorePct: 70,
      passed: true,
    });
    expect(result.answers).toHaveLength(10);
  });

  it('reprova com 6/10 em qualquer modo de cronômetro (RN-09)', () => {
    const result = buildResult({ ...base, answers: makeAnswers(6, 10) });
    expect(result.passed).toBe(false);
  });

  it('copia as respostas e não aceita duração negativa', () => {
    const answers = makeAnswers(1, 1);
    const result = buildResult({ ...base, answers, durationMs: -5 });
    expect(result.answers).not.toBe(answers);
    expect(result.durationMs).toBe(0);
  });
});
