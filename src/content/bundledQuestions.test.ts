import { LEVELS } from '../features/quiz/types';
import { bundledQuestions, getBundledByLevel, toActiveQuestions } from './bundledQuestions';

const base = {
  id: 'ini-001',
  level: 'iniciante',
  category: 'fundamentos',
  statement: 'Uma afirmação de teste.',
  answer: true,
  explanation: 'Uma explicação de teste suficiente.',
  sourceUrl: 'https://code.claude.com/docs/en/overview',
};

describe('bundledQuestions', () => {
  it('embute as perguntas ativas dos 3 níveis', () => {
    expect(bundledQuestions).toHaveLength(30);
    for (const level of LEVELS) {
      const qs = getBundledByLevel(level);
      expect(qs).toHaveLength(10);
      expect(qs.every((q) => q.level === level)).toBe(true);
    }
  });

  it('não expõe o campo active', () => {
    expect(bundledQuestions.some((q) => 'active' in q)).toBe(false);
  });

  it('descarta inativas e inválidas (com aviso)', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const result = toActiveQuestions([
      base,
      { ...base, id: 'ini-002', active: false },
      { ...base, id: 'ini-003', category: 'marketing' },
    ]);
    expect(result.map((q) => q.id)).toEqual(['ini-001']);
    expect(warn).toHaveBeenCalledTimes(1);
    warn.mockRestore();
  });
});
