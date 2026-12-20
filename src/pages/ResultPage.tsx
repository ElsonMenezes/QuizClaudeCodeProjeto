import { Link, Navigate } from 'react-router';

import { CategoryBreakdown } from '../components/CategoryBreakdown';
import { ShareButton } from '../components/ShareButton';
import { Bubble } from '../components/Bubble';
import { buttonPrimary, buttonSecondary, formLabel } from '../components/ui';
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
    <div className="flex flex-col gap-10">
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-1">
          <p className={formLabel}>{texts.result.levelLabel(texts.levels[result.level].name)}</p>
          <h1
            className={`text-[2rem] leading-tight font-extrabold tracking-tight type-wide ${
              passed ? 'text-ok' : 'text-ink'
            }`}
          >
            {texts.result.bands[band]}
          </h1>
        </div>

        <div className="flex flex-wrap items-end gap-x-6 gap-y-2">
          <p className="text-[5.5rem] leading-[0.9] font-extrabold tracking-[-0.03em] type-wide tabular-nums sm:text-[7.5rem]">
            <span className="sr-only">{texts.result.scoreLabel}: </span>
            {texts.result.score(result.scorePct)}
          </p>
          <div className="flex flex-col gap-2 pb-1">
            <p className="text-[1.125rem] font-semibold">
              {texts.result.correctOfTotal(result.correct, result.total)}
            </p>
            {/* O cartão da partida: cada bolha é uma pergunta, marcada quando acertou. */}
            <div className="flex flex-wrap gap-1" aria-hidden="true">
              {result.answers.map((a, i) => (
                <Bubble
                  key={a.questionId}
                  size="sm"
                  filled={a.correct}
                  className={a.correct ? '' : 'border-miss! text-miss!'}
                >
                  {i + 1}
                </Bubble>
              ))}
            </div>
          </div>
        </div>
      </div>

      {(newlyUnlocked || completedTrack) && (
        <p
          role="status"
          className="rounded-md border-l-4 border-ok bg-ok-wash py-3 pr-4 pl-4 font-semibold"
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
