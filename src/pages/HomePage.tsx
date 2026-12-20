import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router';

import { LevelCard } from '../components/LevelCard';
import { Bubble } from '../components/Bubble';
import { XIcon } from '../components/icons';
import { formLabel, sheet } from '../components/ui';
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
    <div className="flex flex-col gap-12">
      <div className="flex flex-col gap-5">
        <div className="flex gap-3">
          <Bubble size="xl" filled>
            V
          </Bubble>
          <Bubble size="xl" strong>
            F
          </Bubble>
        </div>
        <div className="flex flex-col gap-2">
          <h1 className="text-[2.5rem] leading-[1.02] font-extrabold tracking-[-0.02em] type-wide sm:text-[3.75rem]">
            {texts.home.title}
          </h1>
          <p className="text-[1.3125rem] font-semibold text-print type-narrow">
            {texts.app.tagline}
          </p>
        </div>
        <p className="max-w-[60ch] text-[1.125rem] leading-relaxed text-muted">
          {texts.home.intro}
        </p>
      </div>

      {showNotice && (
        <div
          role="status"
          className="flex items-start justify-between gap-3 rounded-md border-l-4 border-print bg-print-wash py-3 pr-2 pl-4"
        >
          <p>{texts.home.lockedNotice}</p>
          <button
            type="button"
            onClick={dismiss}
            aria-label={texts.home.dismissNotice}
            className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-full hover:bg-sheet"
          >
            <XIcon />
          </button>
        </div>
      )}

      <section aria-labelledby="levels-heading" className="flex flex-col gap-4">
        <h2 id="levels-heading" className={formLabel}>
          {texts.home.levelsHeading}
        </h2>
        <div className={`${sheet} divide-y divide-print-line/70`}>
          {LEVELS.map((level, i) => (
            <LevelCard
              key={level}
              level={level}
              position={i + 1}
              unlocked={isUnlocked(progress, level)}
              progress={progress[level]}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
