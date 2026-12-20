import { texts } from '../content/texts';

interface Props {
  /** Número da pergunta atual, a partir de 1. */
  current: number;
  total: number;
}

export function QuizProgress({ current, total }: Props) {
  const label = texts.quiz.progress(current, total);
  return (
    <div className="flex flex-col gap-2">
      <p className="font-mono text-sm text-slate-600 dark:text-slate-400">{label}</p>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={current}
        className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"
      >
        <div
          className="h-full rounded-full bg-brand-600 transition-[width] dark:bg-brand-400"
          style={{ width: `${(current / total) * 100}%` }}
        />
      </div>
    </div>
  );
}
