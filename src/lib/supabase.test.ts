import { createClient } from '@supabase/supabase-js';

import {
  ensureAnonymousSession,
  getSupabase,
  isSupabaseConfigured,
  resetSupabaseForTests,
} from './supabase';

vi.mock('@supabase/supabase-js', () => ({ createClient: vi.fn() }));
const mockedCreateClient = vi.mocked(createClient);

function fakeAuthClient(opts: { session?: boolean; signInError?: boolean }) {
  const auth = {
    getSession: vi.fn().mockResolvedValue({
      data: { session: opts.session ? { access_token: 't' } : null },
      error: null,
    }),
    signInAnonymously: vi
      .fn()
      .mockResolvedValue({ error: opts.signInError ? { message: 'disabled' } : null }),
  };
  return { auth };
}

function configure() {
  vi.stubEnv('VITE_SUPABASE_URL', 'https://exemplo.supabase.co');
  vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'chave-publica');
}

beforeEach(() => {
  resetSupabaseForTests();
  mockedCreateClient.mockReset();
});
afterEach(() => {
  vi.unstubAllEnvs();
});

describe('getSupabase', () => {
  it('sem variáveis de ambiente, devolve null sem carregar o SDK', async () => {
    expect(isSupabaseConfigured()).toBe(false);
    expect(await getSupabase()).toBeNull();
    expect(mockedCreateClient).not.toHaveBeenCalled();
  });

  it('cria o cliente uma única vez com a chave pública', async () => {
    configure();
    const client = fakeAuthClient({});
    mockedCreateClient.mockReturnValue(client as never);
    expect(isSupabaseConfigured()).toBe(true);
    expect(await getSupabase()).toBe(client);
    expect(await getSupabase()).toBe(client);
    expect(mockedCreateClient).toHaveBeenCalledTimes(1);
    expect(mockedCreateClient).toHaveBeenCalledWith(
      'https://exemplo.supabase.co',
      'chave-publica',
      expect.anything(),
    );
  });

  it('URL inválida (createClient lança) vira null, sem erro visível', async () => {
    configure();
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    mockedCreateClient.mockImplementation(() => {
      throw new Error('Invalid supabaseUrl');
    });
    expect(await getSupabase()).toBeNull();
    warn.mockRestore();
  });
});

describe('ensureAnonymousSession (PRD §9.1)', () => {
  it('reaproveita uma sessão existente', async () => {
    configure();
    const client = fakeAuthClient({ session: true });
    mockedCreateClient.mockReturnValue(client as never);
    expect(await ensureAnonymousSession()).toBe(true);
    expect(client.auth.signInAnonymously).not.toHaveBeenCalled();
  });

  it('sem sessão, faz login anônimo e memoriza o sucesso', async () => {
    configure();
    const client = fakeAuthClient({});
    mockedCreateClient.mockReturnValue(client as never);
    expect(await ensureAnonymousSession()).toBe(true);
    expect(await ensureAnonymousSession()).toBe(true);
    expect(client.auth.signInAnonymously).toHaveBeenCalledTimes(1);
  });

  it('falha no login devolve false e permite tentar de novo', async () => {
    configure();
    const client = fakeAuthClient({ signInError: true });
    mockedCreateClient.mockReturnValue(client as never);
    expect(await ensureAnonymousSession()).toBe(false);
    expect(await ensureAnonymousSession()).toBe(false);
    expect(client.auth.signInAnonymously).toHaveBeenCalledTimes(2);
  });

  it('exceção (ex.: offline) devolve false', async () => {
    configure();
    const client = fakeAuthClient({});
    client.auth.getSession.mockRejectedValue(new Error('Failed to fetch'));
    mockedCreateClient.mockReturnValue(client as never);
    expect(await ensureAnonymousSession()).toBe(false);
  });

  it('sem Supabase configurado devolve false', async () => {
    expect(await ensureAnonymousSession()).toBe(false);
  });
});
