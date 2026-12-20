import { buildResult } from '../features/quiz/scoring';
import type { QuizResult } from '../features/quiz/types';
import { MAX_PENDING_ATTEMPTS } from './schemas';
import { defaultStoredState, loadState, saveState, STORAGE_KEY, updateState } from './storage';

function makeResult(i = 0): QuizResult {
  return buildResult({
    clientAttemptId: `00000000-0000-4000-8000-${String(i).padStart(12, '0')}`,
    level: 'iniciante',
    timerMode: 'normal',
    answers: [
      {
        questionId: 'ini-001',
        category: 'fundamentos',
        given: null,
        correct: false,
        timedOut: true,
        timeMs: 20000,
      },
    ],
    durationMs: 21000,
    playedAt: '2026-12-19T12:00:00.000Z',
  });
}

const stored = () => JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as unknown;

describe('storage', () => {
  it('sem valor salvo, devolve o padrão (só o Iniciante liberado, normal, system)', () => {
    const s = loadState();
    expect(s).toEqual(defaultStoredState());
    expect(s.progress.iniciante.unlocked).toBe(true);
    expect(s.progress.intermediario.unlocked).toBe(false);
    expect(s.settings).toEqual({ timerMode: 'normal', theme: 'system' });
  });

  it('grava e lê de volta o mesmo estado', () => {
    const s = defaultStoredState();
    s.progress.intermediario = { unlocked: true, bestScorePct: 80, plays: 3 };
    s.settings = { timerMode: 'desligado', theme: 'dark' };
    s.pendingAttempts = [makeResult(1)];
    saveState(s);
    expect(loadState()).toEqual(s);
  });

  it.each([
    ['JSON quebrado', '{oops'],
    ['versão diferente', JSON.stringify({ ...defaultStoredState(), version: 2 })],
    ['tipo errado', JSON.stringify({ ...defaultStoredState(), settings: { timerMode: 'turbo' } })],
    ['nulo', 'null'],
  ])('valor inválido (%s) vira o padrão e é sobrescrito', (_, raw) => {
    localStorage.setItem(STORAGE_KEY, raw);
    expect(loadState()).toEqual(defaultStoredState());
    expect(stored()).toEqual(defaultStoredState());
  });

  it('partida inválida na fila invalida o estado inteiro', () => {
    const s = { ...defaultStoredState(), pendingAttempts: [{ ...makeResult(), total: 0 }] };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
    expect(loadState().pendingAttempts).toEqual([]);
  });

  it('o Iniciante fica liberado mesmo se o valor salvo disser o contrário', () => {
    const s = defaultStoredState();
    s.progress.iniciante.unlocked = false;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
    expect(loadState().progress.iniciante.unlocked).toBe(true);
  });

  it(`a fila guarda no máximo ${MAX_PENDING_ATTEMPTS} partidas, descartando as mais antigas`, () => {
    const many = Array.from({ length: MAX_PENDING_ATTEMPTS + 5 }, (_, i) => makeResult(i));
    saveState({ ...defaultStoredState(), pendingAttempts: many });
    const queue = loadState().pendingAttempts;
    expect(queue).toHaveLength(MAX_PENDING_ATTEMPTS);
    expect(queue[0]?.clientAttemptId).toBe(many[5]?.clientAttemptId);

    // Também ao ler um valor antigo maior que o limite.
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ ...defaultStoredState(), pendingAttempts: many }),
    );
    expect(loadState().pendingAttempts).toHaveLength(MAX_PENDING_ATTEMPTS);
  });

  it('updateState preserva o que não mudou', () => {
    saveState({ ...defaultStoredState(), pendingAttempts: [makeResult(7)] });
    updateState((s) => ({ ...s, settings: { ...s.settings, theme: 'light' } }));
    const s = loadState();
    expect(s.settings.theme).toBe('light');
    expect(s.pendingAttempts).toHaveLength(1);
  });

  it('sem localStorage disponível, não quebra', () => {
    const get = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('SecurityError');
    });
    const set = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });
    expect(loadState()).toEqual(defaultStoredState());
    expect(() => saveState(defaultStoredState())).not.toThrow();
    get.mockRestore();
    set.mockRestore();
  });
});
