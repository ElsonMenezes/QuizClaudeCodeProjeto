import { createSeededRng, drawQuestions, QUESTIONS_PER_GAME, shuffle } from './draw';
import { makeQuestion, makeQuestions } from './testUtils';

describe('shuffle', () => {
  it('devolve uma permutação sem alterar a entrada', () => {
    const input = [1, 2, 3, 4, 5, 6];
    const out = shuffle(input, createSeededRng(1));
    expect(input).toEqual([1, 2, 3, 4, 5, 6]);
    expect([...out].sort()).toEqual(input);
  });

  it('é determinístico com o mesmo RNG', () => {
    const items = Array.from({ length: 20 }, (_, i) => i);
    expect(shuffle(items, createSeededRng(42))).toEqual(shuffle(items, createSeededRng(42)));
  });

  it('com rng sempre 0 aplica o Fisher–Yates de trás para frente', () => {
    // i=3 troca com 0, i=2 troca com 0, i=1 troca com 0
    expect(shuffle(['a', 'b', 'c', 'd'], () => 0)).toEqual(['b', 'c', 'd', 'a']);
  });

  it('aceita listas vazias e unitárias', () => {
    expect(shuffle([])).toEqual([]);
    expect(shuffle(['x'])).toEqual(['x']);
  });
});

describe('drawQuestions', () => {
  it('sorteia 10 perguntas distintas do conjunto', () => {
    const pool = makeQuestions(25);
    const drawn = drawQuestions(pool, createSeededRng(7));
    expect(drawn).toHaveLength(QUESTIONS_PER_GAME);
    expect(new Set(drawn.map((q) => q.id)).size).toBe(QUESTIONS_PER_GAME);
    expect(drawn.every((q) => pool.includes(q))).toBe(true);
  });

  it('usa todas quando há menos de 10 (RN-03)', () => {
    const drawn = drawQuestions(makeQuestions(6), createSeededRng(3));
    expect(drawn).toHaveLength(6);
  });

  it('nunca repete pergunta, mesmo com ids duplicados na entrada', () => {
    const pool = [...makeQuestions(10), makeQuestion(1, { statement: 'cópia' })];
    const drawn = drawQuestions(pool, createSeededRng(9), 20);
    expect(drawn).toHaveLength(10);
    expect(new Set(drawn.map((q) => q.id)).size).toBe(10);
  });

  it('duas partidas seguidas têm ordem diferente (CA-02)', () => {
    const rng = createSeededRng(2026);
    const pool = makeQuestions(10);
    const first = drawQuestions(pool, rng).map((q) => q.id);
    const second = drawQuestions(pool, rng).map((q) => q.id);
    expect(second).not.toEqual(first);
  });
});

describe('createSeededRng', () => {
  it('gera valores em [0, 1)', () => {
    const rng = createSeededRng(123);
    for (let i = 0; i < 1000; i++) {
      const v = rng();
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });
});
