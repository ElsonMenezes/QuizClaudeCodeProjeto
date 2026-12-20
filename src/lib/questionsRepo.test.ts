import { getBundledByLevel } from '../content/bundledQuestions';
import type { Question } from '../features/quiz/types';
import { fakeClient, fakeQuery } from '../test/fakeSupabase';
import {
  clearQuestionsCache,
  getActiveByLevel,
  QUESTIONS_TIMEOUT_MS,
  rowToQuestion,
} from './questionsRepo';
import { getSupabase } from './supabase';

vi.mock('./supabase', () => ({ getSupabase: vi.fn() }));
const mockedGetSupabase = vi.mocked(getSupabase);

const toRow = (q: Question) => ({
  id: q.id,
  level: q.level,
  category: q.category,
  statement: q.statement,
  answer: q.answer,
  explanation: q.explanation,
  source_url: q.sourceUrl,
});

// Linhas "do banco" com o texto alterado, para distinguir do fallback.
const remoteQuestions = getBundledByLevel('intermediario').map((q) => ({
  ...q,
  statement: `[remoto] ${q.statement}`.slice(0, 220),
}));

let warn: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  clearQuestionsCache();
  mockedGetSupabase.mockReset();
  warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
});
afterEach(() => {
  warn.mockRestore();
});

describe('questionsRepo.getActiveByLevel (RF-08, CA-06)', () => {
  it('usa as perguntas do Supabase, mapeando snake_case → camelCase', async () => {
    const q = fakeQuery({ data: remoteQuestions.map(toRow) });
    const { client, tables } = fakeClient(q);
    mockedGetSupabase.mockResolvedValue(client);

    const result = await getActiveByLevel('intermediario');
    expect(result).toEqual(remoteQuestions);
    expect(tables).toEqual(['questions']);
    expect(q.calls).toEqual([
      {
        method: 'select',
        args: ['id, level, category, statement, answer, explanation, source_url'],
      },
      { method: 'eq', args: ['level', 'intermediario'] },
      { method: 'eq', args: ['active', true] },
    ]);
  });

  it('guarda em cache por nível durante a sessão', async () => {
    const { client, tables } = fakeClient(fakeQuery({ data: remoteQuestions.map(toRow) }));
    mockedGetSupabase.mockResolvedValue(client);
    await getActiveByLevel('intermediario');
    await getActiveByLevel('intermediario');
    expect(tables).toHaveLength(1);
  });

  it('descarta linhas inválidas (com aviso) e linhas de outro nível', async () => {
    const rows = [
      ...remoteQuestions.map(toRow),
      { ...toRow(remoteQuestions[0]!), id: 'int-999', category: 'marketing' },
      { ...toRow(getBundledByLevel('avancado')[0]!) },
    ];
    mockedGetSupabase.mockResolvedValue(fakeClient(fakeQuery({ data: rows })).client);
    const result = await getActiveByLevel('intermediario');
    expect(result).toHaveLength(remoteQuestions.length);
    expect(warn).toHaveBeenCalledWith(
      '[questionsRepo] linha inválida descartada',
      expect.anything(),
      expect.anything(),
    );
  });

  it('sem Supabase configurado, usa o JSON embutido', async () => {
    mockedGetSupabase.mockResolvedValue(null);
    expect(await getActiveByLevel('iniciante')).toEqual(getBundledByLevel('iniciante'));
  });

  it('com erro do Supabase, usa o JSON embutido sem quebrar', async () => {
    mockedGetSupabase.mockResolvedValue(
      fakeClient(fakeQuery({ error: { message: 'Failed to fetch' } })).client,
    );
    expect(await getActiveByLevel('iniciante')).toEqual(getBundledByLevel('iniciante'));
  });

  it('com zero resultados, usa o JSON embutido', async () => {
    mockedGetSupabase.mockResolvedValue(fakeClient(fakeQuery({ data: [] })).client);
    expect(await getActiveByLevel('avancado')).toEqual(getBundledByLevel('avancado'));
  });

  it('quando getSupabase lança, usa o JSON embutido', async () => {
    mockedGetSupabase.mockRejectedValue('falha');
    expect(await getActiveByLevel('avancado')).toEqual(getBundledByLevel('avancado'));
  });

  it(`após ${QUESTIONS_TIMEOUT_MS / 1000}s sem resposta, usa o JSON embutido`, async () => {
    vi.useFakeTimers();
    try {
      mockedGetSupabase.mockResolvedValue(fakeClient(fakeQuery('pending')).client);
      const promise = getActiveByLevel('iniciante');
      await vi.advanceTimersByTimeAsync(QUESTIONS_TIMEOUT_MS);
      expect(await promise).toEqual(getBundledByLevel('iniciante'));
    } finally {
      vi.useRealTimers();
    }
  });
});

describe('rowToQuestion', () => {
  it('aceita linha nula como inválida', () => {
    expect(rowToQuestion(null)).toBeNull();
  });
});
