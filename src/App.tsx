import { Route, Routes } from 'react-router';

import { texts } from './content/texts';

// Fase 0: casca mínima. As páginas reais entram na Fase 3 (PRD §14).
function Placeholder() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-2xl flex-col items-center justify-center gap-3 p-6 text-center">
      <h1 className="text-3xl font-bold tracking-tight text-brand-700 dark:text-brand-300">
        {texts.app.name}
      </h1>
      <p className="font-mono text-sm text-slate-600 dark:text-slate-400">
        {texts.app.underConstruction}
      </p>
    </main>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="*" element={<Placeholder />} />
    </Routes>
  );
}
