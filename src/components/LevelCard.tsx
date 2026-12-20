import { Link } from 'react-router';

import { texts } from '../content/texts';
import type { LevelProgress } from '../features/quiz/progression';
import type { Level } from '../features/quiz/types';
import { LockIcon } from './icons';
import { buttonPrimary, card } from './ui';

interface Props {
  level: Level;
  unlocked: boolean;
  progress: LevelProgress;
}

export function LevelCard({ level, unlocked, progress }: Props) {
  const { name, description } = texts.levels[level];
  const headingId = `level-${level}`;

  return (
    <article
      aria-labelledby={headingId}
      className={`${card} flex flex-col gap-3 ${unlocked ? '' : 'bg-slate-100 dark:bg-slate-900/50'}`}
    >
      <div className="flex items-center justify-between gap-2">
        <h3 id={headingId} className="text-lg font-bold">
          {name}
        </h3>
        {unlocked ? (
          <span className="font-mono text-xs text-slate-600 dark:text-slate-400">
            {progress.bestScorePct === null
              ? texts.home.noScoreYet
              : texts.home.bestScore(progress.bestScorePct)}
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 font-mono text-xs text-slate-600 dark:text-slate-400">
            <LockIcon width="16" height="16" />
            {texts.home.locked}
          </span>
        )}
      </div>
      <p className="text-slate-700 dark:text-slate-300">{description}</p>
      {unlocked ? (
        <Link
          to={`/quiz/${level}`}
          aria-label={texts.home.playLevel(name)}
          className={`${buttonPrimary} self-start`}
        >
          {texts.home.play}
        </Link>
      ) : (
        <p className="text-sm text-slate-600 dark:text-slate-400">{texts.home.lockedHint}</p>
      )}
    </article>
  );
}
