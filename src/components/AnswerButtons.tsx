import { texts } from '../content/texts';
import { Bubble } from './Bubble';

interface Props {
  disabled: boolean;
  /** A resposta marcada nesta pergunta (`null` se o tempo acabou; `undefined` se ainda não respondeu). */
  selected?: boolean | null;
  onAnswer: (value: boolean) => void;
}

const answerButton =
  'group flex min-h-16 flex-1 items-center gap-4 rounded-full border-[1.5px] bg-sheet py-2.5 pr-6 pl-2.5 text-left text-[1.3125rem] font-bold transition-colors disabled:cursor-not-allowed';

/** Botões V/F como bolhas do cartão-resposta. Os atalhos de teclado (V, F, Enter) ficam na página. */
export function AnswerButtons({ disabled, selected, onAnswer }: Props) {
  const options = [
    { value: true, letter: 'V', label: texts.quiz.true },
    { value: false, letter: 'F', label: texts.quiz.false },
  ] as const;

  return (
    <div
      role="group"
      aria-label={texts.quiz.answersGroup}
      className="flex flex-col gap-3 sm:flex-row"
    >
      {options.map(({ value, letter, label }) => {
        const marked = selected === value;
        return (
          <button
            key={letter}
            type="button"
            disabled={disabled}
            onClick={() => onAnswer(value)}
            aria-keyshortcuts={letter}
            aria-describedby="statement"
            className={`${answerButton} ${
              marked
                ? 'border-pen text-ink'
                : 'border-print-line text-ink enabled:hover:border-print disabled:opacity-45'
            }`}
          >
            <Bubble size="lg" filled={marked} animate strong>
              {letter}
            </Bubble>
            {label}
          </button>
        );
      })}
    </div>
  );
}
