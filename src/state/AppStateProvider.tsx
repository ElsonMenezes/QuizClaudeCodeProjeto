import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react';

import { applyResult, defaultProgress, type Progress } from '../features/quiz/progression';
import type { QuizResult, TimerMode } from '../features/quiz/types';
import { useApplyTheme } from '../hooks/useApplyTheme';
import type { Theme } from '../lib/schemas';
import { loadState, updateState } from '../lib/storage';
import { AppStateContext, type AppStateValue, type LastGame, type Settings } from './appState';

interface Props {
  children: ReactNode;
  /** Sobrescreve o progresso salvo (testes). */
  initialProgress?: Progress;
  /** Sobrescreve parte das configurações salvas (testes). */
  initialSettings?: Partial<Settings>;
}

export function AppStateProvider({ children, initialProgress, initialSettings }: Props) {
  const [initial] = useState(() => {
    const stored = loadState();
    return {
      progress: initialProgress ?? stored.progress,
      settings: { ...stored.settings, ...initialSettings },
    };
  });
  const [progress, setProgressState] = useState<Progress>(initial.progress);
  const [settings, setSettingsState] = useState<Settings>(initial.settings);
  const [lastGame, setLastGame] = useState<LastGame | null>(null);

  // Espelho síncrono do progresso, para `completeGame` devolver o resultado na hora.
  const progressRef = useRef(progress);

  const commitProgress = useCallback((next: Progress) => {
    progressRef.current = next;
    setProgressState(next);
    updateState((s) => ({ ...s, progress: next }));
  }, []);

  const commitSettings = useCallback((change: Partial<Settings>) => {
    setSettingsState((current) => ({ ...current, ...change }));
    updateState((s) => ({ ...s, settings: { ...s.settings, ...change } }));
  }, []);

  const completeGame = useCallback(
    (result: QuizResult): LastGame => {
      const update = applyResult(progressRef.current, result);
      commitProgress(update.progress);
      const game: LastGame = {
        result,
        newlyUnlocked: update.newlyUnlocked,
        completedTrack: update.completedTrack,
      };
      setLastGame(game);
      return game;
    },
    [commitProgress],
  );

  const clearLastGame = useCallback(() => setLastGame(null), []);
  const setTimerMode = useCallback(
    (timerMode: TimerMode) => commitSettings({ timerMode }),
    [commitSettings],
  );
  const setTheme = useCallback((theme: Theme) => commitSettings({ theme }), [commitSettings]);
  const resetProgress = useCallback(() => {
    commitProgress(defaultProgress());
    setLastGame(null);
  }, [commitProgress]);

  useApplyTheme(settings.theme);

  const value = useMemo<AppStateValue>(
    () => ({
      progress,
      settings,
      lastGame,
      completeGame,
      clearLastGame,
      setTimerMode,
      setTheme,
      resetProgress,
    }),
    [
      progress,
      settings,
      lastGame,
      completeGame,
      clearLastGame,
      setTimerMode,
      setTheme,
      resetProgress,
    ],
  );

  return <AppStateContext value={value}>{children}</AppStateContext>;
}
