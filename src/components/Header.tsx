import { Link } from 'react-router';

import { texts } from '../content/texts';
import { LogoIcon } from './icons';

export function Header() {
  return (
    <header className="border-b border-slate-200 bg-white/80 dark:border-slate-800 dark:bg-slate-900/80">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-4 py-3">
        <Link
          to="/"
          aria-label={texts.app.homeLink}
          className="inline-flex min-h-11 items-center gap-2 rounded-lg font-bold text-slate-900 dark:text-slate-100"
        >
          <LogoIcon />
          <span>{texts.app.name}</span>
        </Link>
      </div>
    </header>
  );
}
