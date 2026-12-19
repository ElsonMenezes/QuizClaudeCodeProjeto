import { shareResult, siteUrl, type ShareNavigator } from './share';

const TEXT = 'Fiz 80% no nível Iniciante do Quiz Claude Code!';

function abortError() {
  return new DOMException('cancelado', 'AbortError');
}

describe('siteUrl', () => {
  it('usa a URL configurada, sem barra final', () => {
    expect(siteUrl('https://quiz.exemplo.dev/', 'http://localhost:5173')).toBe(
      'https://quiz.exemplo.dev',
    );
  });

  it('sem URL configurada (ou só espaços), usa a origem atual', () => {
    expect(siteUrl(undefined, 'http://localhost:5173')).toBe('http://localhost:5173');
    expect(siteUrl('  ', 'http://localhost:5173')).toBe('http://localhost:5173');
  });

  it('por padrão lê a origem da janela', () => {
    expect(siteUrl('')).toBe(window.location.origin);
  });
});

describe('shareResult', () => {
  it('usa navigator.share quando existe', async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    const writeText = vi.fn();
    const outcome = await shareResult(TEXT, { share, clipboard: { writeText } });
    expect(outcome).toBe('shared');
    expect(share).toHaveBeenCalledWith({ text: TEXT });
    expect(writeText).not.toHaveBeenCalled();
  });

  it('cancelar a folha de compartilhamento não copia nada', async () => {
    const writeText = vi.fn();
    const nav: ShareNavigator = {
      share: vi.fn().mockRejectedValue(abortError()),
      clipboard: { writeText },
    };
    expect(await shareResult(TEXT, nav)).toBe('cancelled');
    expect(writeText).not.toHaveBeenCalled();
  });

  it('se o share falha por outro motivo, copia o texto', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    const nav: ShareNavigator = {
      share: vi.fn().mockRejectedValue(new DOMException('negado', 'NotAllowedError')),
      clipboard: { writeText },
    };
    expect(await shareResult(TEXT, nav)).toBe('copied');
    expect(writeText).toHaveBeenCalledWith(TEXT);
  });

  it('respeita canShare = false e copia', async () => {
    const share = vi.fn();
    const writeText = vi.fn().mockResolvedValue(undefined);
    const outcome = await shareResult(TEXT, {
      share,
      canShare: () => false,
      clipboard: { writeText },
    });
    expect(outcome).toBe('copied');
    expect(share).not.toHaveBeenCalled();
  });

  it('sem Web Share, copia para a área de transferência', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    expect(await shareResult(TEXT, { clipboard: { writeText } })).toBe('copied');
  });

  it('falha quando a cópia é recusada', async () => {
    const writeText = vi.fn().mockRejectedValue(new Error('sem permissão'));
    expect(await shareResult(TEXT, { clipboard: { writeText } })).toBe('failed');
  });

  it('falha quando não há share nem área de transferência', async () => {
    expect(await shareResult(TEXT, {})).toBe('failed');
  });

  it('por padrão usa o navigator global', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { clipboard: { writeText } });
    try {
      expect(await shareResult(TEXT)).toBe('copied');
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
