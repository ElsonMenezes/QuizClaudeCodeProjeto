import { useEffect, useId, useRef } from 'react';

import { buttonPrimary, buttonSecondary } from './ui';

interface Props {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * Diálogo de confirmação com o <dialog> nativo em modo modal: o resto da página fica inerte,
 * o foco fica preso no diálogo e Esc cancela.
 */
export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
}: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const messageId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      aria-describedby={messageId}
      onCancel={(e) => {
        e.preventDefault();
        onCancel();
      }}
      className="m-auto w-[min(28rem,calc(100%-2rem))] rounded-md border border-print-line bg-sheet p-6 text-ink shadow-[0_24px_60px_-20px_rgb(0_0_0/0.35)] backdrop:bg-[rgb(16_20_27/0.55)]"
    >
      <h2 id={titleId} className="text-[1.3125rem] font-extrabold type-wide">
        {title}
      </h2>
      <p id={messageId} className="mt-2 text-muted">
        {message}
      </p>
      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button type="button" autoFocus onClick={onCancel} className={buttonSecondary}>
          {cancelLabel}
        </button>
        <button type="button" onClick={onConfirm} className={buttonPrimary}>
          {confirmLabel}
        </button>
      </div>
    </dialog>
  );
}
