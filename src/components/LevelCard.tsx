import { Link } from 'react-router';

import { texts } from '../content/texts';
import type { LevelProgress } from '../features/quiz/progression';
import { isPassed } from '../features/quiz/scoring';
import type { Level } from '../features/quiz/types';
import { Bubble } from './Bubble';
import { LockIcon } from './icons';
import { buttonPrimary } from './ui';

interface Props {
  level: Level;
  /** Posição na trilha, a partir de 1. */
  position: number;
  unlocked: boolean;
  progress: LevelProgress;
}

/** Uma linha do "cartão" de níveis: número da trilha em bolha, marcada quando o nível foi aprovado. */
export function LevelCard({ level, position, unlocked, progress }: Props) {
  const { name, description } = texts.levels[level];
  const headingId = `level-${level}`;
  const best = progress.bestScorePct;

  return (
    <article
      aria-labelledby={headingId}
      className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-3 px-4 py-5 sm:grid-cols-[auto_1fr_auto] sm:items-center sm:px-6"
    >
      <Bubble size="md" filled={best !== null && isPassed(best)} strong={unlocked}>
        {position}
      </Bubble>
      <div className="flex flex-col gap-1">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h3
            id={headingId}
            className={`text-[1.3125rem] leading-tight font-bold type-wide ${unlocked ? '' : 'text-muted'}`}
          >
            {name}
          </h3>
          {unlocked ? (
            <span className="text-[0.9375rem] font-semibold text-print type-narrow tabular-nums">
              {best === null ? texts.home.noScoreYet : texts.home.bestScore(best)}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-[0.9375rem] font-semibold text-muted type-narrow">
              <LockIcon width="15" height="15" />
              {texts.home.locked}
            </span>
          )}
        </div>
        <p className="max-w-[52ch] text-muted">{description}</p>
      </div>
      <div className="col-start-2 sm:col-start-3">
        {unlocked ? (
          <Link
            to={`/quiz/${level}`}
            aria-label={texts.home.playLevel(name)}
            className={buttonPrimary}
          >
            {texts.home.play}
          </Link>
        ) : (
          <p className="max-w-[18ch] text-[0.9375rem] leading-snug text-muted type-narrow sm:text-right">
            {texts.home.lockedHint}
          </p>
        )}
      </div>
    </article>
  );
}
