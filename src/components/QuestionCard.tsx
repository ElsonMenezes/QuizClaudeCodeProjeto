import type { Ref } from 'react';

import { texts } from '../content/texts';
import type { Question } from '../features/quiz/types';
import { formLabel } from './ui';

interface Props {
  question: Question;
  ref?: Ref<HTMLDivElement>;
}

/** Categoria + afirmação. Focável (tabIndex -1) para receber o foco a cada pergunta. */
export function QuestionCard({ question, ref }: Props) {
  return (
    <div ref={ref} tabIndex={-1} className="flex flex-col gap-3 rounded-md outline-offset-8">
      <p className={formLabel}>
        <span className="sr-only">{texts.quiz.categoryLabel}: </span>
        {texts.categories[question.category]}
      </p>
      <p
        id="statement"
        className="max-w-[40ch] text-[1.5rem] leading-[1.35] font-semibold text-balance sm:text-[1.875rem]"
      >
        {question.statement}
      </p>
    </div>
  );
}
