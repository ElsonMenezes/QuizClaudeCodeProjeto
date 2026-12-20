import { texts } from '../content/texts';
import type { CategoryScore } from '../features/quiz/scoring';
import { Bubble } from './Bubble';
import { formLabel, sheet } from './ui';

interface Props {
  scores: CategoryScore[];
}

/** Uma linha por categoria, com uma bolha por pergunta: marcada quando acertou. */
export function CategoryBreakdown({ scores }: Props) {
  return (
    <section aria-labelledby="by-category" className="flex flex-col gap-4">
      <h2 id="by-category" className={formLabel}>
        {texts.result.byCategory}
      </h2>
      <ul className={`${sheet} divide-y divide-print-line/70`}>
        {scores.map(({ category, correct, total }) => (
          <li
            key={category}
            className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3 sm:px-6"
          >
            <span className="font-semibold">{texts.categories[category]}</span>
            <span className="flex items-center gap-3">
              <span className="flex gap-1" aria-hidden="true">
                {Array.from({ length: total }, (_, i) => (
                  <Bubble key={i} size="sm" filled={i < correct} />
                ))}
              </span>
              <span className="w-10 text-right font-semibold type-narrow tabular-nums">
                {texts.result.categoryScore(correct, total)}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
