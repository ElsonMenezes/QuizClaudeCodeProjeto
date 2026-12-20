import { texts } from '../content/texts';
import { ClockIcon } from './icons';

interface Props {
  remainingMs: number;
  durationMs: number;
}

/** Segundos em que o leitor de tela é avisado (RNF-02: sem anunciar cada segundo). */
const ANNOUNCE_AT = [10, 5] as const;

export function TimerBar({ remainingMs, durationMs }: Props) {
  const seconds = Math.ceil(remainingMs / 1000);
  const fraction = Math.max(0, Math.min(1, remainingMs / durationMs));
  const low = seconds <= 5;
  // O texto da região viva só muda ao cruzar 10s e 5s, então só esses momentos são anunciados.
  const announceAt = ANNOUNCE_AT.findLast((s) => seconds <= s);
  const announcement = announceAt === undefined ? '' : texts.quiz.timerAnnouncement(announceAt);

  return (
    <div className="flex items-center gap-3">
      <ClockIcon className={low ? 'text-miss' : 'text-muted'} />
      <div className="h-1 flex-1 overflow-hidden rounded-full bg-print-line/50" aria-hidden="true">
        <div
          className={`h-full transition-[width] duration-200 ease-linear ${low ? 'bg-miss' : 'bg-print'}`}
          style={{ width: `${fraction * 100}%` }}
        />
      </div>
      <span
        className={`w-10 text-right text-[0.9375rem] font-semibold type-narrow tabular-nums ${
          low ? 'font-bold text-miss' : 'text-muted'
        }`}
      >
        <span className="sr-only">{texts.quiz.timerLabel}: </span>
        {texts.quiz.secondsLeft(seconds)}
      </span>
      <span className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </span>
    </div>
  );
}
