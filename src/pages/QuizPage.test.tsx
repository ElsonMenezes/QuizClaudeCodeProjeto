import { act, fireEvent, screen, within } from '@testing-library/react';

import { answerButton, currentQuestion, renderApp } from '../test/renderApp';

describe('Partida: pergunta e feedback (RF-03, RF-04, CA-02, CA-03)', () => {
  it('mostra nível, progresso, categoria, afirmação e os botões V/F', async () => {
    renderApp('/quiz/iniciante');
    expect(await screen.findByText('Pergunta 1 de 10')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: 'Nível Iniciante' })).toBeInTheDocument();
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '1');
    expect(document.getElementById('statement')).toHaveTextContent(currentQuestion().statement);
    expect(answerButton(true)).toBeEnabled();
    expect(answerButton(false)).toBeEnabled();
  });

  it('o modo desligado esconde o cronômetro (CA-05)', async () => {
    renderApp('/quiz/iniciante', { timerMode: 'desligado' });
    await screen.findByText('Pergunta 1 de 10');
    expect(screen.queryByText(/Tempo restante/)).not.toBeInTheDocument();
  });

  it('feedback correto: status, resposta, explicação, link em nova aba e foco no painel', async () => {
    const { user } = renderApp('/quiz/iniciante');
    await screen.findByText('Pergunta 1 de 10');
    const q = currentQuestion();
    await user.click(answerButton(q.answer));

    const panel = screen.getByRole('region', { name: 'Correto!' });
    expect(panel).toHaveFocus();
    expect(
      within(panel).getByText(`Resposta correta: ${q.answer ? 'Verdadeiro' : 'Falso'}`),
    ).toBeInTheDocument();
    expect(within(panel).getByText(q.explanation)).toBeInTheDocument();
    const link = within(panel).getByRole('link', { name: /Saiba mais na documentação/ });
    expect(link).toHaveAttribute('href', q.sourceUrl);
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');

    // Região viva anuncia o status.
    const live = document.querySelector('p[aria-live="polite"]');
    expect(live).toHaveTextContent('Correto!');

    expect(answerButton(true)).toBeDisabled();
    expect(answerButton(false)).toBeDisabled();
  });

  it('feedback incorreto', async () => {
    const { user } = renderApp('/quiz/iniciante');
    await screen.findByText('Pergunta 1 de 10');
    await user.click(answerButton(!currentQuestion().answer));
    expect(screen.getByRole('region', { name: 'Incorreto' })).toBeInTheDocument();
  });

  it('atalhos V/F respondem, não deixam responder de novo e Enter avança', async () => {
    const { user } = renderApp('/quiz/iniciante');
    await screen.findByText('Pergunta 1 de 10');
    const q = currentQuestion();

    await user.keyboard(q.answer ? 'v' : 'f');
    expect(screen.getByRole('region', { name: 'Correto!' })).toBeInTheDocument();

    // Tentar mudar a resposta não tem efeito (RN-10).
    await user.keyboard(q.answer ? 'f' : 'v');
    expect(screen.getByRole('region', { name: 'Correto!' })).toBeInTheDocument();

    await user.keyboard('{Enter}');
    expect(screen.getByText('Pergunta 2 de 10')).toBeInTheDocument();
    expect(answerButton(true)).toBeEnabled();
  });

  it('Enter sobre o botão "Próxima" avança uma única vez', async () => {
    const { user } = renderApp('/quiz/iniciante');
    await screen.findByText('Pergunta 1 de 10');
    await user.keyboard('v');
    screen.getByRole('button', { name: 'Próxima' }).focus();
    await user.keyboard('{Enter}');
    expect(screen.getByText('Pergunta 2 de 10')).toBeInTheDocument();
  });

  it('"Sair" com confirmação descarta a partida (RF-11, CA-02)', async () => {
    const { user } = renderApp('/quiz/iniciante');
    await screen.findByText('Pergunta 1 de 10');
    await user.keyboard('v');

    await user.click(screen.getByRole('button', { name: 'Sair' }));
    const dialog = screen.getByRole('dialog', { name: 'Sair da partida?' });
    expect(within(dialog).getByText('Sua partida não será salva.')).toBeInTheDocument();

    // Atalhos não agem com o diálogo aberto.
    await user.keyboard('{Enter}');
    expect(screen.getByText('Pergunta 1 de 10')).toBeInTheDocument();

    await user.click(within(dialog).getByRole('button', { name: 'Sair' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Quiz Claude Code' })).toBeInTheDocument();
    expect(screen.getByText('Ainda não jogado')).toBeInTheDocument();
  });

  it('cancelar a saída continua a partida', async () => {
    const { user } = renderApp('/quiz/iniciante');
    await screen.findByText('Pergunta 1 de 10');
    await user.click(screen.getByRole('button', { name: 'Sair' }));
    await user.click(screen.getByRole('button', { name: 'Continuar jogando' }));
    expect(screen.getByText('Pergunta 1 de 10')).toBeInTheDocument();
    expect(answerButton(true)).toBeEnabled();
  });
});

describe('Cronômetro na partida (RN-08, CA-02, CA-05)', () => {
  beforeEach(() => {
    // Só intervalos e o relógio: promessas e setTimeout seguem reais.
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'Date'] });
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  const advance = (ms: number) =>
    act(() => {
      vi.advanceTimersByTime(ms);
    });

  async function start(timerMode: 'normal' | 'estendido') {
    renderApp('/quiz/iniciante', { timerMode });
    await act(async () => {});
    expect(screen.getByText('Pergunta 1 de 10')).toBeInTheDocument();
  }

  it('no modo normal, aos 20s sem responder aparece "Tempo esgotado" e conta como erro', async () => {
    await start('normal');
    expect(screen.getByText('20s')).toBeInTheDocument();

    advance(10_000);
    expect(screen.getByText('10 segundos restantes')).toBeInTheDocument();
    advance(5_000);
    expect(screen.getByText('5 segundos restantes')).toBeInTheDocument();

    advance(5_000);
    expect(screen.getByRole('region', { name: 'Tempo esgotado' })).toBeInTheDocument();
    expect(answerButton(true)).toBeDisabled();
  });

  it('o cronômetro não corre durante o feedback e reinicia na próxima pergunta', async () => {
    await start('normal');
    advance(3_000);
    fireEvent.click(answerButton(true));
    advance(60_000);
    expect(screen.queryByRole('region', { name: 'Tempo esgotado' })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Próxima' }));
    expect(screen.getByText('Pergunta 2 de 10')).toBeInTheDocument();
    expect(screen.getByText('20s')).toBeInTheDocument();
  });

  it('o modo estendido dá 40s', async () => {
    await start('estendido');
    expect(screen.getByText('40s')).toBeInTheDocument();
    advance(39_000);
    expect(screen.queryByRole('region', { name: 'Tempo esgotado' })).not.toBeInTheDocument();
    advance(1_000);
    expect(screen.getByRole('region', { name: 'Tempo esgotado' })).toBeInTheDocument();
  });
});
