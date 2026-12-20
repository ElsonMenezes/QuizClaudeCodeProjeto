import { texts } from '../content/texts';
import { Bubble } from './Bubble';

interface Props {
  /** Número da pergunta atual, a partir de 1. */
  current: number;
  total: number;
  /** Quantas perguntas já foram respondidas. */
  answered: number;
}

/** A coluna de números do cartão-resposta: respondidas marcadas a caneta, a atual em destaque. */
export function QuizProgress({ current, total, answered }: Props) {
  const label = texts.quiz.progress(current, total);
  return (
    <div className="flex flex-col gap-2">
      <p className="text-[0.9375rem] font-semibold text-print type-narrow tabular-nums">{label}</p>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={current}
        className="flex flex-wrap gap-1.5"
      >
        {Array.from({ length: total }, (_, i) => (
          <Bubble
            key={i}
            size="sm"
            filled={i < answered}
            strong={i + 1 === current}
            className={i + 1 === current && i >= answered ? 'ring-2 ring-print/30' : ''}
          >
            {i + 1}
          </Bubble>
        ))}
      </div>
    </div>
  );
}
