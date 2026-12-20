import { REPO_URL, texts } from '../content/texts';

export function Footer() {
  return (
    <footer className="border-t border-print-line">
      <div className="mx-auto flex max-w-3xl flex-col gap-1 px-4 py-6 text-[0.9375rem] text-muted type-narrow sm:px-6">
        <p className="font-semibold text-ink">{texts.footer.disclaimer}</p>
        <p>{texts.footer.privacy}</p>
        <p>
          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center underline decoration-print-line underline-offset-4 hover:text-ink hover:decoration-print"
          >
            {texts.footer.repo}
          </a>
        </p>
      </div>
    </footer>
  );
}
