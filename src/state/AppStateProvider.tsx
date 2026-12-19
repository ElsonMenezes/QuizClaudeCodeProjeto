import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react';

import { applyResult, defaultProgress, type Progress } from '../features/quiz/progression';
import type { QuizResult } from '../features/quiz/types';
import { AppStateContext, type AppStateValue, type LastGame, type Settings } from './appState';

interface Props {
  children: ReactNode;
  initialProgress?: Progress;
  initialSettings?: Settings;
}

export function AppStateProvider({ children, initialProgress, initialSettings }: Props) {
  const [progress, setProgress] = useState<Progress>(() => initialProgress ?? defaultProgress());
  const [settings] = useState<Settings>(() => initialSettings ?? { timerMode: 'normal' });
  const [lastGame, setLastGame] = useState<LastGame | null>(null);

  // Espelho síncrono do progresso, para `completeGame` devolver o resultado na hora.
  const progressRef = useRef(progress);

  const completeGame = useCallback((result: QuizResult): LastGame => {
    const update = applyResult(progressRef.current, result);
    progressRef.current = update.progress;
    setProgress(update.progress);
    const game: LastGame = {
      result,
      newlyUnlocked: update.newlyUnlocked,
      completedTrack: update.completedTrack,
    };
    setLastGame(game);
    return game;
  }, []);

  const clearLastGame = useCallback(() => setLastGame(null), []);

  const value = useMemo<AppStateValue>(
    () => ({ progress, settings, lastGame, completeGame, clearLastGame }),
    [progress, settings, lastGame, completeGame, clearLastGame],
  );

  return <AppStateContext value={value}>{children}</AppStateContext>;
}
