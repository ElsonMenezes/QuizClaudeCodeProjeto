// Estado global do app: progresso, configurações e a última partida concluída.
// Progresso e configurações persistem no localStorage (src/lib/storage.ts).
import { createContext, useContext } from 'react';

import type { Progress } from '../features/quiz/progression';
import type { Level, QuizResult, TimerMode } from '../features/quiz/types';
import type { Theme } from '../lib/schemas';

export interface Settings {
  timerMode: TimerMode;
  theme: Theme;
}

export interface LastGame {
  result: QuizResult;
  newlyUnlocked: Level | null;
  completedTrack: boolean;
}

export interface AppStateValue {
  progress: Progress;
  settings: Settings;
  /** Partida recém-concluída, exibida em /resultado (RF-12). */
  lastGame: LastGame | null;
  /** Aplica a partida ao progresso (RF-06), grava e a guarda como `lastGame`. */
  completeGame: (result: QuizResult) => LastGame;
  clearLastGame: () => void;
  setTimerMode: (mode: TimerMode) => void;
  setTheme: (theme: Theme) => void;
  /** Volta o progresso ao padrão (RF-07). Configurações e fila offline são mantidas. */
  resetProgress: () => void;
}

export const AppStateContext = createContext<AppStateValue | null>(null);

export function useAppState(): AppStateValue {
  const value = useContext(AppStateContext);
  if (!value) throw new Error('useAppState deve ser usado dentro de <AppStateProvider>');
  return value;
}
