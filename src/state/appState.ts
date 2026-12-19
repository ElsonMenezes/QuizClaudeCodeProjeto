// Estado global do app: progresso, configurações e a última partida concluída.
// Fase 3: em memória. A Fase 4 persiste progresso e configurações no localStorage.
import { createContext, useContext } from 'react';

import type { Progress } from '../features/quiz/progression';
import type { Level, QuizResult, TimerMode } from '../features/quiz/types';

export interface Settings {
  timerMode: TimerMode;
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
  /** Aplica a partida ao progresso (RF-06) e a guarda como `lastGame`. */
  completeGame: (result: QuizResult) => LastGame;
  clearLastGame: () => void;
}

export const AppStateContext = createContext<AppStateValue | null>(null);

export function useAppState(): AppStateValue {
  const value = useContext(AppStateContext);
  if (!value) throw new Error('useAppState deve ser usado dentro de <AppStateProvider>');
  return value;
}
