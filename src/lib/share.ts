// Compartilhamento do resultado (RF-10): Web Share API, com cópia para a área de transferência
// como fallback. O texto não leva nenhum dado pessoal.

export type ShareOutcome = 'shared' | 'copied' | 'cancelled' | 'failed';

/** Só o que este módulo usa de `navigator` (injetável nos testes). */
export interface ShareNavigator {
  share?: (data: ShareData) => Promise<void>;
  canShare?: (data: ShareData) => boolean;
  clipboard?: Pick<Clipboard, 'writeText'>;
}

/** URL pública do site: `VITE_SITE_URL` ou, sem ela, a origem atual. Sem barra final. */
export function siteUrl(
  configured: string | undefined = import.meta.env.VITE_SITE_URL,
  origin: string = window.location.origin,
): string {
  const url = configured?.trim() || origin;
  return url.replace(/\/+$/, '');
}

function isAbort(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError';
}

export async function shareResult(
  text: string,
  nav: ShareNavigator = navigator as ShareNavigator,
): Promise<ShareOutcome> {
  const data: ShareData = { text };

  if (typeof nav.share === 'function' && (nav.canShare?.(data) ?? true)) {
    try {
      await nav.share(data);
      return 'shared';
    } catch (error) {
      // A pessoa fechou a folha de compartilhamento: não é erro e não copia nada.
      if (isAbort(error)) return 'cancelled';
      // Outros erros (ex.: NotAllowedError sem gesto do usuário) caem na cópia.
    }
  }

  if (typeof nav.clipboard?.writeText === 'function') {
    try {
      await nav.clipboard.writeText(text);
      return 'copied';
    } catch {
      return 'failed';
    }
  }

  return 'failed';
}
