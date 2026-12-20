import { applyResult, defaultProgress, isUnlocked, nextLevel } from './progression';
import { buildResult } from './scoring';
import { makeAnswers } from './testUtils';
import type { Level } from './types';

function result(level: Level, correct: number, total = 10) {
  return buildResult({
    clientAttemptId: 'id',
    level,
    timerMode: 'normal',
    answers: makeAnswers(correct, total),
    durationMs: 1000,
    playedAt: '2026-12-19T12:00:00.000Z',
  });
}

describe('defaultProgress / isUnlocked', () => {
  it('no primeiro acesso só o Iniciante está liberado (CA-01)', () => {
    const p = defaultProgress();
    expect(isUnlocked(p, 'iniciante')).toBe(true);
    expect(isUnlocked(p, 'intermediario')).toBe(false);
    expect(isUnlocked(p, 'avancado')).toBe(false);
  });

  it('o Iniciante é sempre liberado, mesmo com dado salvo dizendo o contrário (RN-02)', () => {
    const p = defaultProgress();
    p.iniciante.unlocked = false;
    expect(isUnlocked(p, 'iniciante')).toBe(true);
  });
});

describe('nextLevel', () => {
  it('segue a ordem dos níveis', () => {
    expect(nextLevel('iniciante')).toBe('intermediario');
    expect(nextLevel('intermediario')).toBe('avancado');
    expect(nextLevel('avancado')).toBeNull();
  });
});

describe('applyResult', () => {
  it('7/10 no Iniciante libera o Intermediário (CA-01)', () => {
    const { progress, newlyUnlocked, completedTrack } = applyResult(
      defaultProgress(),
      result('iniciante', 7),
    );
    expect(progress.intermediario.unlocked).toBe(true);
    expect(newlyUnlocked).toBe('intermediario');
    expect(completedTrack).toBe(false);
  });

  it('6/10 não libera o próximo nível', () => {
    const { progress, newlyUnlocked } = applyResult(defaultProgress(), result('iniciante', 6));
    expect(progress.intermediario.unlocked).toBe(false);
    expect(newlyUnlocked).toBeNull();
  });

  it('conta partidas e guarda a maior nota, não a última (RN-07, CA-01)', () => {
    let p = defaultProgress();
    p = applyResult(p, result('iniciante', 9)).progress;
    p = applyResult(p, result('iniciante', 4)).progress;
    expect(p.iniciante.bestScorePct).toBe(90);
    expect(p.iniciante.plays).toBe(2);
  });

  it('grava nota 0 como melhor nota na primeira partida', () => {
    const { progress } = applyResult(defaultProgress(), result('iniciante', 0));
    expect(progress.iniciante.bestScorePct).toBe(0);
  });

  it('o desbloqueio é permanente: reprovar depois não bloqueia de novo (RN-06)', () => {
    let p = applyResult(defaultProgress(), result('iniciante', 8)).progress;
    const second = applyResult(p, result('iniciante', 2));
    p = second.progress;
    expect(p.intermediario.unlocked).toBe(true);
    expect(second.newlyUnlocked).toBeNull();
  });

  it('aprovar de novo não reporta desbloqueio novo', () => {
    const p = applyResult(defaultProgress(), result('iniciante', 10)).progress;
    expect(applyResult(p, result('iniciante', 10)).newlyUnlocked).toBeNull();
  });

  it('aprovação no Avançado conclui a trilha (RN-13)', () => {
    const update = applyResult(defaultProgress(), result('avancado', 7));
    expect(update.completedTrack).toBe(true);
    expect(update.newlyUnlocked).toBeNull();
    expect(applyResult(defaultProgress(), result('avancado', 6)).completedTrack).toBe(false);
  });

  it('não altera o progresso recebido', () => {
    const p = defaultProgress();
    applyResult(p, result('iniciante', 10));
    expect(p).toEqual(defaultProgress());
  });
});
