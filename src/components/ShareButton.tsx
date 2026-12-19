import { useEffect, useState } from 'react';

import { texts } from '../content/texts';
import { shareResult, type ShareOutcome } from '../lib/share';
import { ShareIcon } from './icons';
import { buttonSecondary } from './ui';

/** Quanto tempo o "Copiado!" fica visível. */
export const SHARE_STATUS_MS = 3000;

interface Props {
  text: string;
}

export function ShareButton({ text }: Props) {
  const [outcome, setOutcome] = useState<ShareOutcome | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (outcome === null) return;
    const id = setTimeout(() => setOutcome(null), SHARE_STATUS_MS);
    return () => clearTimeout(id);
  }, [outcome]);

  async function handleClick() {
    setBusy(true);
    try {
      setOutcome(await shareResult(text));
    } finally {
      setBusy(false);
    }
  }

  const message =
    outcome === 'copied'
      ? texts.result.share.copied
      : outcome === 'failed'
        ? texts.result.share.failed
        : '';

  return (
    <>
      <button type="button" className={buttonSecondary} onClick={handleClick} disabled={busy}>
        <ShareIcon />
        {texts.result.share.button}
      </button>
      {/* Sempre no DOM, para o leitor de tela anunciar a mudança (aria-live). Num contêiner
          flex-wrap, fica numa linha própria abaixo dos botões. */}
      <p
        role="status"
        className="order-last min-h-5 basis-full text-sm font-semibold text-slate-700 dark:text-slate-300"
      >
        {message}
      </p>
    </>
  );
}
