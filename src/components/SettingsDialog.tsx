import { useEffect, useId, useRef, useState } from 'react';

import { texts } from '../content/texts';
import { TIMER_MODES } from '../features/quiz/types';
import type { Theme } from '../lib/schemas';
import { useAppState } from '../state/appState';
import { ConfirmDialog } from './ConfirmDialog';
import { XIcon } from './icons';
import { buttonSecondary } from './ui';

interface Props {
  open: boolean;
  onClose: () => void;
}

const THEMES: readonly Theme[] = ['system', 'light', 'dark'];

const radioRow =
  'flex min-h-11 cursor-pointer items-start gap-3 rounded-md px-3 py-2 hover:bg-print-wash';

/** Configurações (RF-07): diálogo modal nativo (foco preso, Esc fecha). Mudanças salvas na hora. */
export function SettingsDialog({ open, onClose }: Props) {
  const { settings, setTimerMode, setTheme, resetProgress } = useAppState();
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetDone, setResetDone] = useState(false);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const close = () => {
    setResetDone(false);
    onClose();
  };

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[min(32rem,calc(100%-2rem))] overflow-y-auto rounded-md border border-print-line bg-sheet p-6 text-ink shadow-[0_24px_60px_-20px_rgb(0_0_0/0.35)] backdrop:bg-[rgb(16_20_27/0.55)]"
    >
      <div className="flex items-center justify-between gap-4">
        <h2 id={titleId} className="text-[1.5rem] font-extrabold type-wide">
          {texts.settings.title}
        </h2>
        <button
          type="button"
          onClick={close}
          aria-label={texts.settings.close}
          className="-m-2 inline-flex min-h-11 min-w-11 items-center justify-center rounded-full hover:bg-print-wash"
        >
          <XIcon />
        </button>
      </div>

      <fieldset className="mt-6 flex flex-col gap-1">
        <legend className="mb-2 text-[0.9375rem] font-semibold text-print type-narrow">
          {texts.settings.timer.legend}
        </legend>
        {TIMER_MODES.map((mode) => (
          <label key={mode} className={radioRow}>
            <input
              type="radio"
              name="timerMode"
              value={mode}
              checked={settings.timerMode === mode}
              onChange={() => setTimerMode(mode)}
              className="mt-1 size-4 accent-pen"
            />
            <span className="flex flex-col">
              <span className="font-medium">{texts.settings.timer.modes[mode].label}</span>
              <span className="text-[0.9375rem] text-muted">
                {texts.settings.timer.modes[mode].description}
              </span>
            </span>
          </label>
        ))}
        <p className="mt-2 text-[0.9375rem] text-muted">{texts.settings.timer.note}</p>
      </fieldset>

      <fieldset className="mt-6 flex flex-col gap-1">
        <legend className="mb-2 text-[0.9375rem] font-semibold text-print type-narrow">
          {texts.settings.theme.legend}
        </legend>
        {THEMES.map((theme) => (
          <label key={theme} className={radioRow}>
            <input
              type="radio"
              name="theme"
              value={theme}
              checked={settings.theme === theme}
              onChange={() => setTheme(theme)}
              className="mt-1 size-4 accent-pen"
            />
            <span className="font-medium">{texts.settings.theme.options[theme]}</span>
          </label>
        ))}
      </fieldset>

      <section className="mt-6 flex flex-col gap-2 border-t border-print-line pt-6">
        <h3 className="text-[0.9375rem] font-semibold text-print type-narrow">
          {texts.settings.reset.heading}
        </h3>
        <p className="text-[0.9375rem] text-muted">{texts.settings.reset.description}</p>
        <button
          type="button"
          onClick={() => setConfirmReset(true)}
          className={`${buttonSecondary} self-start border-miss text-miss hover:border-miss`}
        >
          {texts.settings.reset.button}
        </button>
        <p role="status" className="text-[0.9375rem] font-semibold text-ok">
          {resetDone ? texts.settings.reset.done : ''}
        </p>
      </section>

      <ConfirmDialog
        open={confirmReset}
        title={texts.settings.reset.confirmTitle}
        message={texts.settings.reset.confirmMessage}
        confirmLabel={texts.settings.reset.confirm}
        cancelLabel={texts.settings.reset.cancel}
        onConfirm={() => {
          resetProgress();
          setConfirmReset(false);
          setResetDone(true);
        }}
        onCancel={() => setConfirmReset(false)}
      />
    </dialog>
  );
}
