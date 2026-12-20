import type { Ref } from 'react';

import { texts } from '../content/texts';
import type { Question } from '../features/quiz/types';

interface Props {
  question: Question;
  ref?: Ref<HTMLDivElement>;
}

/** Etiqueta da categoria + afirmação. Focável (tabIndex -1) para receber o foco a cada pergunta. */
export function QuestionCard({ question, ref }: Props) {
  return (
    <div ref={ref} tabIndex={-1} className="flex flex-col gap-3 rounded-lg outline-offset-4">
      <p>
        <span className="sr-only">{texts.quiz.categoryLabel}: </span>
        <span className="inline-block rounded-md bg-brand-50 px-2 py-0.5 font-mono text-xs font-medium text-brand-700 dark:bg-brand-900 dark:text-brand-100">
          {texts.categories[question.category]}
        </span>
      </p>
      <p id="statement" className="text-xl leading-relaxed font-semibold sm:text-2xl">
        {question.statement}
      </p>
    </div>
  );
}
