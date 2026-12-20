import { Link } from 'react-router';

import { buttonPrimary } from '../components/ui';
import { texts } from '../content/texts';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function NotFoundPage() {
  useDocumentTitle(texts.notFound.documentTitle);
  return (
    <div className="flex flex-col items-start gap-4">
      <h1 className="text-[2rem] font-extrabold tracking-tight type-wide">
        {texts.notFound.title}
      </h1>
      <p className="text-muted">{texts.notFound.message}</p>
      <Link to="/" className={buttonPrimary}>
        {texts.notFound.backHome}
      </Link>
    </div>
  );
}
