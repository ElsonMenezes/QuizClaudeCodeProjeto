import { fireEvent, screen, within } from '@testing-library/react';

import { loadState } from '../lib/storage';
import { allUnlocked, answerButton, playGame, renderApp } from '../test/renderApp';

async function openSettings(user: ReturnType<typeof renderApp>['user']) {
  await user.click(screen.getByRole('button', { name: 'Configurações' }));
  return screen.getByRole('dialog', { name: 'Configurações' });
}

describe('Configurações (RF-07, CA-05)', () => {
  it('mostra o modo e o tema atuais', async () => {
    const { user } = renderApp('/', { timerMode: 'normal' });
    const dialog = await openSettings(user);
    expect(within(dialog).getByRole('radio', { name: /Normal/ })).toBeChecked();
    expect(within(dialog).getByRole('radio', { name: /Seguir o sistema/ })).toBeChecked();
  });

  it('o modo estendido dá 40s na próxima partida e é salvo na hora', async () => {
    const { user } = renderApp('/', { timerMode: 'normal' });
    const dialog = await openSettings(user);
    await user.click(within(dialog).getByRole('radio', { name: /Estendido/ }));
    expect(loadState().settings.timerMode).toBe('estendido');
    await user.click(within(dialog).getByRole('button', { name: 'Fechar configurações' }));

    await user.click(screen.getByRole('link', { name: 'Jogar o nível Iniciante' }));
    expect(await screen.findByText('40s')).toBeInTheDocument();
  });

  it('o modo desligado esconde o cronômetro e a partida libera o nível normalmente', async () => {
    const { user } = renderApp('/', { timerMode: 'normal' });
    const dialog = await openSettings(user);
    await user.click(within(dialog).getByRole('radio', { name: /Desligado/ }));
    await user.click(within(dialog).getByRole('button', { name: 'Fechar configurações' }));

    await user.click(screen.getByRole('link', { name: 'Jogar o nível Iniciante' }));
    await screen.findByText('Pergunta 1 de 10');
    expect(screen.queryByText(/Tempo restante/)).not.toBeInTheDocument();

    await playGame(user, 7);
    expect(await screen.findByRole('heading', { name: 'Aprovado!' })).toBeInTheDocument();
    expect(loadState().progress.intermediario.unlocked).toBe(true);
  });

  it('mudar o cronômetro no meio da partida só vale para a próxima', async () => {
    const { user } = renderApp('/quiz/iniciante', { timerMode: 'normal' });
    expect(await screen.findByText('20s')).toBeInTheDocument();
    const dialog = await openSettings(user);
    await user.click(within(dialog).getByRole('radio', { name: /Desligado/ }));
    await user.click(within(dialog).getByRole('button', { name: 'Fechar configurações' }));
    expect(screen.getByText(/Tempo restante/)).toBeInTheDocument();
  });

  it('com as configurações abertas, as teclas V/F não respondem a pergunta', async () => {
    const { user } = renderApp('/quiz/iniciante');
    await screen.findByText('Pergunta 1 de 10');
    await openSettings(user);
    await user.keyboard('v');
    expect(answerButton(true)).toBeEnabled();
  });

  it('Esc (evento cancel) fecha o diálogo', async () => {
    const { user } = renderApp('/');
    const dialog = await openSettings(user);
    fireEvent(dialog, new Event('cancel', { cancelable: true }));
    expect(dialog).not.toHaveAttribute('open');
  });

  it('o tema escuro aplica a classe dark e persiste depois de recarregar', async () => {
    const first = renderApp('/');
    const dialog = await openSettings(first.user);
    await first.user.click(within(dialog).getByRole('radio', { name: 'Escuro' }));
    expect(document.documentElement).toHaveClass('dark');
    expect(loadState().settings.theme).toBe('dark');

    first.unmount();
    document.documentElement.className = '';
    renderApp('/', { fromStorage: true });
    expect(document.documentElement).toHaveClass('dark');
  });

  it('o tema claro remove a classe dark', async () => {
    const { user } = renderApp('/');
    const dialog = await openSettings(user);
    await user.click(within(dialog).getByRole('radio', { name: 'Escuro' }));
    await user.click(within(dialog).getByRole('radio', { name: 'Claro' }));
    expect(document.documentElement).not.toHaveClass('dark');
  });

  it('o tema do sistema segue prefers-color-scheme', () => {
    const original = window.matchMedia;
    window.matchMedia = vi.fn().mockReturnValue({
      matches: true,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    });
    try {
      renderApp('/');
      expect(document.documentElement).toHaveClass('dark');
    } finally {
      window.matchMedia = original;
    }
  });

  it('"Zerar progresso", após confirmar, volta ao estado padrão', async () => {
    const progress = allUnlocked();
    progress.iniciante = { unlocked: true, bestScorePct: 90, plays: 4 };
    const { user } = renderApp('/', { progress });
    expect(screen.getByRole('link', { name: 'Jogar o nível Avançado' })).toBeInTheDocument();

    const dialog = await openSettings(user);
    await user.click(within(dialog).getByRole('button', { name: 'Zerar progresso' }));
    const confirm = screen.getByRole('dialog', { name: 'Zerar o progresso?' });
    await user.click(within(confirm).getByRole('button', { name: 'Zerar' }));
    expect(within(dialog).getByText('Progresso zerado.')).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: 'Fechar configurações' }));

    expect(screen.queryByRole('link', { name: 'Jogar o nível Avançado' })).not.toBeInTheDocument();
    expect(screen.getByText('Ainda não jogado')).toBeInTheDocument();
    expect(loadState().progress.iniciante).toEqual({
      unlocked: true,
      bestScorePct: null,
      plays: 0,
    });
  });

  it('cancelar "Zerar progresso" não apaga nada', async () => {
    const { user } = renderApp('/', { progress: allUnlocked() });
    const dialog = await openSettings(user);
    await user.click(within(dialog).getByRole('button', { name: 'Zerar progresso' }));
    await user.click(screen.getByRole('button', { name: 'Cancelar' }));
    await user.click(within(dialog).getByRole('button', { name: 'Fechar configurações' }));
    expect(screen.getByRole('link', { name: 'Jogar o nível Avançado' })).toBeInTheDocument();
  });
});

describe('Persistência do progresso (RF-06, CA-05)', () => {
  it('o progresso sobrevive ao recarregamento', async () => {
    const first = renderApp('/quiz/iniciante');
    await playGame(first.user, 8);
    await screen.findByRole('heading', { name: 'Aprovado!' });
    first.unmount();

    renderApp('/', { fromStorage: true });
    expect(screen.getByRole('link', { name: 'Jogar o nível Intermediário' })).toBeInTheDocument();
    expect(screen.getByText('Melhor nota: 80%')).toBeInTheDocument();
  });
});
