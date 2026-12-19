import { Link } from 'react-router';

import { buttonPrimary } from '../components/ui';
import { texts } from '../content/texts';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function NotFoundPage() {
  useDocumentTitle(texts.notFound.documentTitle);
  return (
    <div className="flex flex-col items-start gap-4">
      <h1 className="text-3xl font-bold">{texts.notFound.title}</h1>
      <p className="text-slate-700 dark:text-slate-300">{texts.notFound.message}</p>
      <Link to="/" className={buttonPrimary}>
        {texts.notFound.backHome}
      </Link>
    </div>
  );
}
