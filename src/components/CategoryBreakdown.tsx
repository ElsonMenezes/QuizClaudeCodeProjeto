import { texts } from '../content/texts';
import type { CategoryScore } from '../features/quiz/scoring';

interface Props {
  scores: CategoryScore[];
}

export function CategoryBreakdown({ scores }: Props) {
  return (
    <section aria-labelledby="by-category" className="flex flex-col gap-3">
      <h2 id="by-category" className="text-lg font-bold">
        {texts.result.byCategory}
      </h2>
      <ul className="flex flex-col gap-2">
        {scores.map(({ category, correct, total }) => (
          <li key={category} className="flex flex-col gap-1">
            <div className="flex justify-between gap-2">
              <span>{texts.categories[category]}</span>
              <span className="font-mono tabular-nums">
                {texts.result.categoryScore(correct, total)}
              </span>
            </div>
            <div
              className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"
              aria-hidden="true"
            >
              <div
                className="h-full rounded-full bg-brand-600 dark:bg-brand-400"
                style={{ width: `${(correct / total) * 100}%` }}
              />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
