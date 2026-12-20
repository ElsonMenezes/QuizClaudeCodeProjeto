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

  const tone = answer.correct
    ? 'border-green-700 bg-green-50 dark:border-green-400 dark:bg-green-950/40'
    : 'border-red-700 bg-red-50 dark:border-red-400 dark:bg-red-950/40';
  const statusColor = answer.correct
    ? 'text-green-800 dark:text-green-300'
    : 'text-red-800 dark:text-red-300';
  const StatusIcon = answer.timedOut ? ClockIcon : answer.correct ? CheckIcon : XIcon;

  return (
    <section
      ref={panelRef}
      tabIndex={-1}
      aria-labelledby="feedback-status"
      className={`flex flex-col gap-3 rounded-2xl border-2 p-5 ${tone}`}
    >
      <h2
        id="feedback-status"
        className={`flex items-center gap-2 text-xl font-bold ${statusColor}`}
      >
        <StatusIcon />
        {feedbackStatus(answer)}
      </h2>
      <p className="font-semibold">
        {texts.feedback.correctAnswer(question.answer ? texts.quiz.true : texts.quiz.false)}
      </p>
      <p className="leading-relaxed text-slate-800 dark:text-slate-200">{question.explanation}</p>
      <a
        href={question.sourceUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-11 items-center gap-1 self-start font-medium text-brand-700 underline underline-offset-2 dark:text-brand-300"
      >
        {texts.feedback.learnMore}
        <ExternalIcon />
        <span className="sr-only">{texts.feedback.opensInNewTab}</span>
      </a>
      <button type="button" onClick={onNext} className={`${buttonPrimary} self-end`}>
        {isLast ? texts.feedback.seeResult : texts.feedback.next}
      </button>
    </section>
  );
}
