// Renderiza o app completo numa rota, com estado inicial opcional, e ajuda a jogar partidas.
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';

import App from '../App';
import { bundledQuestions } from '../content/bundledQuestions';
import { defaultProgress, type Progress } from '../features/quiz/progression';
import type { Question, TimerMode } from '../features/quiz/types';
import { AppStateProvider } from '../state/AppStateProvider';

interface Options {
  progress?: Progress;
  timerMode?: TimerMode;
  /** Usa só o que está no localStorage, como num recarregamento real da página. */
  fromStorage?: boolean;
}

export function renderApp(
  path = '/',
  { progress, timerMode = 'desligado', fromStorage = false }: Options = {},
) {
  const user = userEvent.setup();
  const utils = render(
    <MemoryRouter initialEntries={[path]}>
      <AppStateProvider
        initialProgress={fromStorage ? undefined : progress}
        initialSettings={fromStorage ? undefined : { timerMode }}
      >
        <App />
      </AppStateProvider>
    </MemoryRouter>,
  );
  return { user, ...utils };
}

export function allUnlocked(): Progress {
  const p = defaultProgress();
  p.intermediario.unlocked = true;
  p.avancado.unlocked = true;
  return p;
}

/** Pergunta exibida agora, achada pela afirmação na tela. */
export function currentQuestion(): Question {
  const text = document.getElementById('statement')?.textContent;
  const q = bundledQuestions.find((x) => x.statement === text);
  if (!q) throw new Error(`Pergunta não encontrada na tela: ${text}`);
  return q;
}

export function answerButton(value: boolean) {
  return screen.getByRole('button', { name: value ? 'Verdadeiro' : 'Falso' });
}

/** Joga a partida inteira acertando as `correct` primeiras perguntas. */
export async function playGame(user: ReturnType<typeof userEvent.setup>, correct: number) {
  await screen.findByText('Pergunta 1 de 10');
  for (let i = 0; i < 10; i++) {
    const q = currentQuestion();
    await user.click(answerButton(i < correct ? q.answer : !q.answer));
    await user.click(screen.getByRole('button', { name: i === 9 ? 'Ver resultado' : 'Próxima' }));
  }
}
