import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router';

import { LevelCard } from '../components/LevelCard';
import { XIcon } from '../components/icons';
import { texts } from '../content/texts';
import { isUnlocked } from '../features/quiz/progression';
import { LEVELS } from '../features/quiz/types';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useAppState } from '../state/appState';
import { LOCKED_NOTICE } from './quizNotices';

export function HomePage() {
  useDocumentTitle(texts.home.documentTitle);
  const { progress } = useAppState();
  const location = useLocation();
  const navigate = useNavigate();
  const fromLocked = (location.state as { notice?: string } | null)?.notice === LOCKED_NOTICE;
  const [showNotice, setShowNotice] = useState(fromLocked);

  const dismiss = () => {
    setShowNotice(false);
    // Limpa o estado do histórico para o aviso não voltar ao recarregar.
    void navigate('.', { replace: true, state: null });
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-3">
        <h1 className="text-3xl font-bold tracking-tight text-brand-700 sm:text-4xl dark:text-brand-300">
          {texts.home.title}
        </h1>
        <p className="font-mono text-sm text-slate-600 dark:text-slate-400">{texts.app.tagline}</p>
        <p className="text-lg leading-relaxed text-slate-700 dark:text-slate-300">
          {texts.home.intro}
        </p>
      </div>

      {showNotice && (
        <div
          role="status"
          className="flex items-start justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-900 dark:border-amber-700 dark:bg-amber-950/50 dark:text-amber-100"
        >
          <p>{texts.home.lockedNotice}</p>
          <button
            type="button"
            onClick={dismiss}
            aria-label={texts.home.dismissNotice}
            className="-m-2 inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg"
          >
            <XIcon />
          </button>
        </div>
      )}

      <section aria-labelledby="levels-heading" className="flex flex-col gap-4">
        <h2 id="levels-heading" className="text-xl font-bold">
          {texts.home.levelsHeading}
        </h2>
        <div className="grid gap-4">
          {LEVELS.map((level) => (
            <LevelCard
              key={level}
              level={level}
              unlocked={isUnlocked(progress, level)}
              progress={progress[level]}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
