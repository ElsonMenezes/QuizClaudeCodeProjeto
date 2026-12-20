// Desbloqueio de níveis e melhor nota (RN-02, RN-06, RN-07, RN-13, RF-06).
import { LEVELS, type Level, type QuizResult } from './types';

export interface LevelProgress {
  unlocked: boolean;
  bestScorePct: number | null;
  plays: number;
}

export type Progress = Record<Level, LevelProgress>;

export function defaultProgress(): Progress {
  return {
    iniciante: { unlocked: true, bestScorePct: null, plays: 0 },
    intermediario: { unlocked: false, bestScorePct: null, plays: 0 },
    avancado: { unlocked: false, bestScorePct: null, plays: 0 },
  };
}

export function nextLevel(level: Level): Level | null {
  return LEVELS[LEVELS.indexOf(level) + 1] ?? null;
}

/** O Iniciante está sempre liberado (RN-02). */
export function isUnlocked(progress: Progress, level: Level): boolean {
  return level === 'iniciante' || progress[level].unlocked;
}

export interface ProgressUpdate {
  progress: Progress;
  /** Nível liberado por esta partida (não estava liberado antes), ou `null`. */
  newlyUnlocked: Level | null;
  /** Aprovação no último nível: fim da trilha (RN-13). */
  completedTrack: boolean;
}

/** Aplica uma partida concluída ao progresso, sem alterar a entrada. */
export function applyResult(progress: Progress, result: QuizResult): ProgressUpdate {
  const current = progress[result.level];
  const updated: Progress = {
    ...progress,
    [result.level]: {
      ...current,
      unlocked: true,
      plays: current.plays + 1,
      bestScorePct: Math.max(current.bestScorePct ?? 0, result.scorePct),
    },
  };

  const next = nextLevel(result.level);
  let newlyUnlocked: Level | null = null;
  if (result.passed && next) {
    if (!isUnlocked(progress, next)) newlyUnlocked = next;
    updated[next] = { ...updated[next], unlocked: true };
  }

  return {
    progress: updated,
    newlyUnlocked,
    completedTrack: result.passed && next === null,
  };
}
