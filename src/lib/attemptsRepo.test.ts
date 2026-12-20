import { buildResult } from '../features/quiz/scoring';
import type { QuizResult } from '../features/quiz/types';
import { fakeClient, fakeQuery } from '../test/fakeSupabase';
import { flushPending, save, startAttemptsSync, toAttemptRow } from './attemptsRepo';
import { defaultStoredState, loadState, saveState } from './storage';
import { ensureAnonymousSession, getSupabase, isSupabaseConfigured } from './supabase';

vi.mock('./supabase', () => ({
  getSupabase: vi.fn(),
  ensureAnonymousSession: vi.fn(),
  isSupabaseConfigured: vi.fn(),
}));
const mocks = {
  getSupabase: vi.mocked(getSupabase),
  ensureSession: vi.mocked(ensureAnonymousSession),
  configured: vi.mocked(isSupabaseConfigured),
};

function makeResult(n: number): QuizResult {
  return buildResult({
    clientAttemptId: `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`,
    level: 'avancado',
    timerMode: 'estendido',
    answers: [
      {
        questionId: 'adv-002',
        category: 'hooks',
        given: true,
        correct: true,
        timedOut: false,
        timeMs: 7340,
      },
    ],
    durationMs: 9000,
    playedAt: '2026-12-19T12:00:00.000Z',
  });
}

const queueIds = () => loadState().pendingAttempts.map((r) => r.clientAttemptId);

beforeEach(() => {
  mocks.getSupabase.mockReset();
  mocks.ensureSession.mockReset().mockResolvedValue(true);
  mocks.configured.mockReset().mockReturnValue(true);
});

describe('toAttemptRow', () => {
  it('mapeia para snake_case, sem user_id', () => {
    const r = makeResult(1);
    expect(toAttemptRow(r)).toEqual({
      client_attempt_id: r.clientAttemptId,
      level: 'avancado',
      total: 1,
      correct: 1,
      score_pct: 100,
      passed: true,
      timer_mode: 'estendido',
      duration_ms: 9000,
      answers: r.answers,
      played_at: '2026-12-19T12:00:00.000Z',
    });
  });
});

describe('attemptsRepo.save (RF-09, CA-07)', () => {
  it('insere em quiz_attempts e não enfileira', async () => {
    const insert = fakeQuery({});
    const { client, tables } = fakeClient(insert);
    mocks.getSupabase.mockResolvedValue(client);

    expect(await save(makeResult(1))).toBe('saved');
    expect(tables).toEqual(['quiz_attempts']);
    expect(insert.calls[0]).toEqual({ method: 'insert', args: [toAttemptRow(makeResult(1))] });
    expect(queueIds()).toEqual([]);
  });

  it('erro de rede enfileira a partida', async () => {
    mocks.getSupabase.mockResolvedValue(
      fakeClient(fakeQuery({ error: { message: 'Failed to fetch' } })).client,
    );
    expect(await save(makeResult(1))).toBe('queued');
    expect(queueIds()).toEqual([makeResult(1).clientAttemptId]);
  });

  it('sem sessão anônima, enfileira', async () => {
    mocks.getSupabase.mockResolvedValue(fakeClient(fakeQuery({})).client);
    mocks.ensureSession.mockResolvedValue(false);
    expect(await save(makeResult(1))).toBe('queued');
  });

  it('cliente indisponível (URL inválida), enfileira', async () => {
    mocks.getSupabase.mockResolvedValue(null);
    expect(await save(makeResult(1))).toBe('queued');
  });

  it('exceção inesperada enfileira, sem lançar', async () => {
    mocks.getSupabase.mockRejectedValue(new Error('boom'));
    expect(await save(makeResult(1))).toBe('queued');
  });

  it('client_attempt_id duplicado (23505) conta como sucesso', async () => {
    mocks.getSupabase.mockResolvedValue(
      fakeClient(fakeQuery({ error: { message: 'duplicate key', code: '23505' } })).client,
    );
    expect(await save(makeResult(1))).toBe('saved');
    expect(queueIds()).toEqual([]);
  });

  it('sem Supabase configurado, não grava nem enfileira', async () => {
    mocks.configured.mockReturnValue(false);
    expect(await save(makeResult(1))).toBe('disabled');
    expect(mocks.getSupabase).not.toHaveBeenCalled();
    expect(queueIds()).toEqual([]);
  });

  it('não duplica a mesma partida na fila', async () => {
    mocks.getSupabase.mockResolvedValue(null);
    await save(makeResult(1));
    await save(makeResult(1));
    expect(queueIds()).toHaveLength(1);
  });
});

describe('attemptsRepo.flushPending', () => {
  function seedQueue(...ns: number[]) {
    saveState({ ...defaultStoredState(), pendingAttempts: ns.map(makeResult) });
  }

  it('reenvia em ordem e esvazia a fila', async () => {
    seedQueue(1, 2, 3);
    const insert = fakeQuery({});
    mocks.getSupabase.mockResolvedValue(fakeClient(insert).client);

    expect(await flushPending()).toBe(3);
    expect(
      insert.calls.map((c) => (c.args[0] as { client_attempt_id: string }).client_attempt_id),
    ).toEqual([1, 2, 3].map((n) => makeResult(n).clientAttemptId));
    expect(queueIds()).toEqual([]);
  });

  it('para no primeiro erro e mantém o restante', async () => {
    seedQueue(1, 2, 3);
    mocks.getSupabase.mockResolvedValue(
      fakeClient(fakeQuery({}), fakeQuery({ error: { message: 'offline' } })).client,
    );
    expect(await flushPending()).toBe(1);
    expect(queueIds()).toEqual([2, 3].map((n) => makeResult(n).clientAttemptId));
  });

  it('um item já gravado antes (23505) sai da fila: a linha existe uma única vez (CA-07)', async () => {
    seedQueue(1);
    mocks.getSupabase.mockResolvedValue(
      fakeClient(fakeQuery({ error: { message: 'duplicate', code: '23505' } })).client,
    );
    expect(await flushPending()).toBe(1);
    expect(queueIds()).toEqual([]);
  });

  it('mantém partidas enfileiradas durante o envio', async () => {
    seedQueue(1);
    let release: () => void = () => {};
    const gate = new Promise<void>((r) => (release = r));
    mocks.ensureSession.mockImplementation(async () => {
      await gate;
      return true;
    });
    mocks.getSupabase.mockResolvedValue(fakeClient(fakeQuery({})).client);

    const flushing = flushPending();
    // Chega uma partida nova (gravação falhou) enquanto a fila é enviada.
    const queue = loadState().pendingAttempts;
    saveState({ ...defaultStoredState(), pendingAttempts: [...queue, makeResult(9)] });
    release();

    expect(await flushing).toBe(1);
    expect(queueIds()).toEqual([makeResult(9).clientAttemptId]);
  });

  it('chamadas simultâneas compartilham a mesma execução', async () => {
    seedQueue(1);
    mocks.getSupabase.mockResolvedValue(fakeClient(fakeQuery({})).client);
    const a = flushPending();
    const b = flushPending();
    expect(b).toBe(a);
    await a;
    expect(flushPending()).not.toBe(a);
  });

  it('depois de um envio com a fila vazia, o próximo envio ainda funciona (regressão)', async () => {
    mocks.getSupabase.mockResolvedValue(fakeClient(fakeQuery({})).client);
    expect(await flushPending()).toBe(0);
    seedQueue(1);
    expect(await flushPending()).toBe(1);
    expect(queueIds()).toEqual([]);
  });

  it('fila vazia ou sem Supabase configurado não faz nada', async () => {
    expect(await flushPending()).toBe(0);
    seedQueue(1);
    mocks.configured.mockReturnValue(false);
    expect(await flushPending()).toBe(0);
    expect(queueIds()).toHaveLength(1);
  });
});

describe('startAttemptsSync', () => {
  it('abre a sessão, envia a fila e reenvia no evento online', async () => {
    saveState({ ...defaultStoredState(), pendingAttempts: [makeResult(1)] });
    const insert = fakeQuery({});
    mocks.getSupabase.mockResolvedValue(fakeClient(insert).client);

    const stop = startAttemptsSync();
    await vi.waitFor(() => expect(queueIds()).toEqual([]));
    expect(mocks.ensureSession).toHaveBeenCalled();

    saveState({ ...defaultStoredState(), pendingAttempts: [makeResult(2)] });
    window.dispatchEvent(new Event('online'));
    await vi.waitFor(() => expect(queueIds()).toEqual([]));

    stop();
    saveState({ ...defaultStoredState(), pendingAttempts: [makeResult(3)] });
    window.dispatchEvent(new Event('online'));
    await new Promise((r) => setTimeout(r, 10));
    expect(queueIds()).toHaveLength(1);
  });

  it('sem Supabase configurado, não faz nada', () => {
    mocks.configured.mockReturnValue(false);
    const stop = startAttemptsSync();
    expect(mocks.ensureSession).not.toHaveBeenCalled();
    stop();
  });
});
