import { REPO_URL, texts } from '../content/texts';

export function Footer() {
  return (
    <footer className="border-t border-slate-200 dark:border-slate-800">
      <div className="mx-auto flex max-w-3xl flex-col gap-1 px-4 py-6 text-sm text-slate-600 dark:text-slate-400">
        <p className="font-medium">{texts.footer.disclaimer}</p>
        <p>{texts.footer.privacy}</p>
        <p>
          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center underline underline-offset-2 hover:text-slate-900 dark:hover:text-slate-100"
          >
            {texts.footer.repo}
          </a>
        </p>
      </div>
    </footer>
  );
}
