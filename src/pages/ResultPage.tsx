import { Link, Navigate } from 'react-router';

import { CategoryBreakdown } from '../components/CategoryBreakdown';
import { ShareButton } from '../components/ShareButton';
import { buttonPrimary, buttonSecondary } from '../components/ui';
import { texts } from '../content/texts';
import { isUnlocked, nextLevel } from '../features/quiz/progression';
import { categoryBreakdown, resultBand } from '../features/quiz/scoring';
import { siteUrl } from '../lib/share';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useAppState } from '../state/appState';

export function ResultPage() {
  useDocumentTitle(texts.result.documentTitle);
  const { lastGame, progress } = useAppState();

  // Sem partida recém-concluída (ex.: recarregou a página), volta para a Home (RF-12).
  if (!lastGame) return <Navigate to="/" replace />;

  const { result, newlyUnlocked, completedTrack } = lastGame;
  const band = resultBand(result.scorePct);
  const next = nextLevel(result.level);
  const canGoNext = next !== null && isUnlocked(progress, next);
  const passed = result.passed;

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <p className="font-mono text-sm text-slate-600 dark:text-slate-400">
          {texts.result.levelLabel(texts.levels[result.level].name)}
        </p>
        <h1
          className={`text-3xl font-bold tracking-tight ${
            passed ? 'text-green-800 dark:text-green-300' : 'text-slate-900 dark:text-slate-100'
          }`}
        >
          {texts.result.bands[band]}
        </h1>
      </div>

      <div className="flex flex-wrap items-baseline gap-x-6 gap-y-2">
        <p className="text-5xl font-bold tabular-nums">
          <span className="sr-only">{texts.result.scoreLabel}: </span>
          {texts.result.score(result.scorePct)}
        </p>
        <p className="text-lg text-slate-700 dark:text-slate-300">
          {texts.result.correctOfTotal(result.correct, result.total)}
        </p>
      </div>

      {(newlyUnlocked || completedTrack) && (
        <p
          role="status"
          className="rounded-xl border border-green-700 bg-green-50 p-4 font-semibold text-green-900 dark:border-green-400 dark:bg-green-950/40 dark:text-green-100"
        >
          {completedTrack
            ? texts.result.trackCompleted
            : texts.result.unlocked(texts.levels[newlyUnlocked!].name)}
        </p>
      )}

      <CategoryBreakdown scores={categoryBreakdown(result.answers)} />

      <div className="flex flex-wrap gap-3">
        <Link to={`/quiz/${result.level}`} className={buttonPrimary}>
          {texts.result.playAgain}
        </Link>
        {canGoNext && (
          <Link to={`/quiz/${next}`} className={buttonSecondary}>
            {texts.result.nextLevel}
          </Link>
        )}
        <ShareButton
          text={texts.result.share.message(
            result.scorePct,
            texts.levels[result.level].name,
            siteUrl(),
          )}
        />
        <Link to="/" className={buttonSecondary}>
          {texts.result.home}
        </Link>
      </div>
    </div>
  );
}
