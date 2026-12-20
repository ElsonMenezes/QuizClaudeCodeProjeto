import { Route, Routes } from 'react-router';

import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { texts } from './content/texts';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { QuizPage } from './pages/QuizPage';
import { ResultPage } from './pages/ResultPage';

export default function App() {
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-full focus:bg-pen focus:px-4 focus:py-2 focus:text-on-pen"
      >
        {texts.app.skipToContent}
      </a>
      <Header />
      <main id="conteudo" className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6 sm:py-14">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/quiz/:nivel" element={<QuizPage />} />
          <Route path="/resultado" element={<ResultPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
