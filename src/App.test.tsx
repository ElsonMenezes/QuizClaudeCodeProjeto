import { screen, within } from '@testing-library/react';

import { allUnlocked, playGame, renderApp } from './test/renderApp';

describe('Home (CA-01)', () => {
  it('no primeiro acesso só o Iniciante está liberado', () => {
    renderApp('/');
    expect(screen.getByRole('heading', { level: 1, name: 'Quiz Claude Code' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Jogar o nível Iniciante' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Intermediário/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Avançado/ })).not.toBeInTheDocument();
    expect(screen.getAllByText('Faça 70% ou mais no nível anterior')).toHaveLength(2);
  });

  it('mostra o aviso de não afiliação no rodapé (RF-13)', () => {
    renderApp('/');
    const footer = screen.getByRole('contentinfo');
    expect(
      within(footer).getByText('Projeto não oficial, sem afiliação com a Anthropic.'),
    ).toBeInTheDocument();
    expect(within(footer).getByRole('link', { name: /GitHub/ })).toHaveAttribute(
      'rel',
      'noopener noreferrer',
    );
  });
});

describe('Rotas (RF-02, RF-12)', () => {
  it('nível bloqueado pela URL volta para a Home com aviso', async () => {
    const { user } = renderApp('/quiz/avancado');
    const notice = await screen.findByRole('status');
    expect(notice).toHaveTextContent('Esse nível ainda está bloqueado');
    await user.click(screen.getByRole('button', { name: 'Fechar aviso' }));
    expect(screen.queryByText(/Esse nível ainda está bloqueado/)).not.toBeInTheDocument();
  });

  it('nível inválido leva à página 404', () => {
    renderApp('/quiz/expert');
    expect(
      screen.getByRole('heading', { level: 1, name: 'Página não encontrada' }),
    ).toBeInTheDocument();
  });

  it('rota desconhecida leva à página 404', () => {
    renderApp('/qualquer');
    expect(
      screen.getByRole('heading', { level: 1, name: 'Página não encontrada' }),
    ).toBeInTheDocument();
  });

  it('/resultado sem partida recém-concluída redireciona para a Home', () => {
    renderApp('/resultado');
    expect(screen.getByRole('heading', { level: 1, name: 'Quiz Claude Code' })).toBeInTheDocument();
  });
});

describe('Partida completa (CA-01, CA-04)', () => {
  it('7/10 no Iniciante aprova e libera o Intermediário', async () => {
    const { user } = renderApp('/quiz/iniciante');
    await playGame(user, 7);

    expect(await screen.findByRole('heading', { level: 1, name: 'Aprovado!' })).toBeInTheDocument();
    expect(screen.getByText('70%')).toBeInTheDocument();
    expect(screen.getByText('7 de 10 acertos')).toBeInTheDocument();
    expect(screen.getByText('Você liberou o nível Intermediário!')).toHaveAttribute(
      'role',
      'status',
    );

    // Desempenho por categoria soma o total da partida.
    const breakdown = screen.getByRole('region', { name: 'Desempenho por categoria' });
    const totals = within(breakdown)
      .getAllByText(/^\d+\/\d+$/)
      .map((el) => Number(el.textContent!.split('/')[1]));
    expect(totals.reduce((a, b) => a + b, 0)).toBe(10);

    expect(screen.getByRole('link', { name: 'Próximo nível' })).toHaveAttribute(
      'href',
      '/quiz/intermediario',
    );
    await user.click(screen.getByRole('link', { name: 'Início' }));
    expect(screen.getByRole('link', { name: 'Jogar o nível Intermediário' })).toBeInTheDocument();
    expect(screen.getByText('Melhor nota: 70%')).toBeInTheDocument();
  });

  it('6/10 reprova e não libera o próximo nível', async () => {
    const { user } = renderApp('/quiz/iniciante');
    await playGame(user, 6);

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Quase lá — revise e tente de novo' }),
    ).toBeInTheDocument();
    expect(screen.getByText('60%')).toBeInTheDocument();
    expect(screen.queryByText(/Você liberou/)).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Próximo nível' })).not.toBeInTheDocument();
  });

  it('aprovação no Avançado conclui a trilha, sem "Próximo nível" (RN-13)', async () => {
    const { user } = renderApp('/quiz/avancado', { progress: allUnlocked() });
    await playGame(user, 10);

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Excelente!' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/concluiu a trilha completa/)).toHaveAttribute('role', 'status');
    expect(screen.queryByRole('link', { name: 'Próximo nível' })).not.toBeInTheDocument();
  });

  it('"Jogar novamente" inicia uma nova partida do mesmo nível', async () => {
    const { user } = renderApp('/quiz/iniciante');
    await playGame(user, 2);
    await user.click(await screen.findByRole('link', { name: 'Jogar novamente' }));
    expect(await screen.findByText('Pergunta 1 de 10')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: 'Nível Iniciante' })).toBeInTheDocument();
  });
});

describe('Compartilhar (RF-10, CA-08)', () => {
  const expectedText = (pct: number) =>
    `Fiz ${pct}% no nível Iniciante do Quiz Claude Code! Teste seus conhecimentos: ${window.location.origin}`;

  it('sem Web Share, copia o texto e mostra "Copiado!"', async () => {
    const { user } = renderApp('/quiz/iniciante');
    await playGame(user, 8);

    await user.click(await screen.findByRole('button', { name: 'Compartilhar' }));
    expect(await screen.findByText('Copiado!')).toHaveAttribute('role', 'status');
    // userEvent.setup() instala uma área de transferência falsa no navigator.
    expect(await navigator.clipboard.readText()).toBe(expectedText(80));
  });

  it('com Web Share, abre a folha nativa e não copia', async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'share', { value: share, configurable: true });
    try {
      const { user } = renderApp('/quiz/iniciante');
      await playGame(user, 10);
      await user.click(await screen.findByRole('button', { name: 'Compartilhar' }));
      expect(share).toHaveBeenCalledWith({ text: expectedText(100) });
      expect(screen.queryByText('Copiado!')).not.toBeInTheDocument();
    } finally {
      delete (navigator as { share?: unknown }).share;
    }
  });
});
