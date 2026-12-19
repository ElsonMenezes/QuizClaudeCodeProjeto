import { texts } from '../content/texts';

interface Props {
  disabled: boolean;
  onAnswer: (value: boolean) => void;
}

const answerButton =
  'flex min-h-14 flex-1 items-center justify-center gap-3 rounded-xl border-2 px-4 py-3 text-lg font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-50';

/** Botões V/F. Os atalhos de teclado (V, F, Enter) ficam na página do quiz. */
export function AnswerButtons({ disabled, onAnswer }: Props) {
  return (
    <div
      role="group"
      aria-label={texts.quiz.answersGroup}
      className="flex flex-col gap-3 sm:flex-row"
    >
      <button
        type="button"
        disabled={disabled}
        onClick={() => onAnswer(true)}
        aria-keyshortcuts="V"
        aria-describedby="statement"
        className={`${answerButton} border-green-700 bg-white text-green-800 hover:bg-green-50 dark:border-green-400 dark:bg-slate-900 dark:text-green-300 dark:hover:bg-green-950`}
      >
        {texts.quiz.true}
        <kbd className="rounded border border-current px-1.5 font-mono text-xs" aria-hidden="true">
          V
        </kbd>
      </button>
      <button
        type="button"
        disabled={disabled}
        onClick={() => onAnswer(false)}
        aria-keyshortcuts="F"
        aria-describedby="statement"
        className={`${answerButton} border-red-700 bg-white text-red-800 hover:bg-red-50 dark:border-red-400 dark:bg-slate-900 dark:text-red-300 dark:hover:bg-red-950`}
      >
        {texts.quiz.false}
        <kbd className="rounded border border-current px-1.5 font-mono text-xs" aria-hidden="true">
          F
        </kbd>
      </button>
    </div>
  );
}
