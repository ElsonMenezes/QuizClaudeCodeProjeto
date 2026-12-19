import { useEffect } from 'react';

import type { Theme } from '../lib/schemas';

const DARK_QUERY = '(prefers-color-scheme: dark)';

/** Aplica a classe `dark` no <html>; no tema `system`, segue `prefers-color-scheme` ao vivo. */
export function useApplyTheme(theme: Theme) {
  useEffect(() => {
    const root = document.documentElement;
    const media = typeof window.matchMedia === 'function' ? window.matchMedia(DARK_QUERY) : null;

    const apply = () => {
      const dark = theme === 'dark' || (theme === 'system' && (media?.matches ?? false));
      root.classList.toggle('dark', dark);
      root.style.colorScheme = dark ? 'dark' : 'light';
    };
    apply();

    if (theme !== 'system' || !media) return;
    media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, [theme]);
}
