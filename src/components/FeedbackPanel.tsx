import { useEffect, useRef } from 'react';

import { texts } from '../content/texts';
import type { AnswerRecord, Question } from '../features/quiz/types';
import { feedbackStatus } from './feedbackStatus';
import { CheckIcon, ClockIcon, ExternalIcon, XIcon } from './icons';
import { buttonPrimary } from './ui';

interface Props {
  question: Question;
  answer: AnswerRecord;
  isLast: boolean;
  onNext: () => void;
}

/** Recebe o foco ao aparecer (CA-03). O anúncio do status fica na região viva da página. */
export function FeedbackPanel({ question, answer, isLast, onNext }: Props) {
  const panelRef = useRef<HTMLElement>(null);

  useEffect(() => {
    panelRef.current?.focus();
  }, []);

  const tone = answer.correct ? 'border-ok' : 'border-miss';
  const statusColor = answer.correct ? 'text-ok' : 'text-miss';
  const StatusIcon = answer.timedOut ? ClockIcon : answer.correct ? CheckIcon : XIcon;

  return (
    <section
      ref={panelRef}
      tabIndex={-1}
      aria-labelledby="feedback-status"
      className={`flex flex-col gap-3 rounded-md border-l-4 bg-sheet py-5 pr-5 pl-5 shadow-[0_1px_0_var(--c-print-line)] sm:pl-6 ${tone}`}
    >
      <h2
        id="feedback-status"
        className={`flex items-center gap-2 text-[1.3125rem] font-extrabold type-wide ${statusColor}`}
      >
        <StatusIcon width="22" height="22" strokeWidth="2.5" />
        {feedbackStatus(answer)}
      </h2>
      <p className="font-semibold">
        {texts.feedback.correctAnswer(question.answer ? texts.quiz.true : texts.quiz.false)}
      </p>
      <p className="max-w-[65ch] text-ink/85">{question.explanation}</p>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <a
          href={question.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center gap-1 font-semibold text-pen underline decoration-pen/40 underline-offset-4 hover:decoration-pen"
        >
          {texts.feedback.learnMore}
          <ExternalIcon />
          <span className="sr-only">{texts.feedback.opensInNewTab}</span>
        </a>
        <button type="button" onClick={onNext} className={`${buttonPrimary} ml-auto`}>
          {isLast ? texts.feedback.seeResult : texts.feedback.next}
        </button>
      </div>
    </section>
  );
}
