import { useState } from 'react';
import { Link } from 'react-router';

import { texts } from '../content/texts';
import { LogoIcon, SettingsIcon } from './icons';
import { SettingsDialog } from './SettingsDialog';

export function Header() {
  const [settingsOpen, setSettingsOpen] = useState(false);

  return (
    <header className="border-b border-print-line bg-sheet">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-4 py-2 sm:px-6">
        <Link
          to="/"
          aria-label={texts.app.homeLink}
          className="inline-flex min-h-11 items-center gap-3 rounded-md text-[0.9375rem] font-extrabold tracking-tight text-ink type-wide"
        >
          <LogoIcon />
          <span>{texts.app.name}</span>
        </Link>
        <button
          type="button"
          onClick={() => setSettingsOpen(true)}
          aria-label={texts.settings.open}
          aria-haspopup="dialog"
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full text-muted transition-colors hover:bg-print-wash hover:text-print"
        >
          <SettingsIcon />
        </button>
      </div>
      <SettingsDialog open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </header>
  );
}
