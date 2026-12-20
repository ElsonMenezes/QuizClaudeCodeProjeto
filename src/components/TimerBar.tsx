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
      <ClockIcon className={low ? 'text-red-700 dark:text-red-400' : 'text-slate-500'} />
      <div
        className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"
        aria-hidden="true"
      >
        <div
          className={`h-full rounded-full transition-[width] duration-200 ease-linear ${
            low ? 'bg-red-600 dark:bg-red-400' : 'bg-brand-600 dark:bg-brand-400'
          }`}
          style={{ width: `${fraction * 100}%` }}
        />
      </div>
      <span
        className={`w-10 text-right font-mono text-sm tabular-nums ${
          low ? 'font-bold text-red-700 dark:text-red-400' : 'text-slate-700 dark:text-slate-300'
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
