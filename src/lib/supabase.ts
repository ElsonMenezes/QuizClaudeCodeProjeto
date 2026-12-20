// Cliente Supabase e sessão anônima (PRD §9.1).
// O SDK é carregado sob demanda (import dinâmico) para ficar fora do JS inicial (RNF-01).
// Sem as variáveis VITE_SUPABASE_* ou com URL inválida, devolve `null` e o app segue só com o
// fallback local (RNF-07).
import type { SupabaseClient } from '@supabase/supabase-js';

let clientPromise: Promise<SupabaseClient | null> | null = null;
let sessionPromise: Promise<boolean> | null = null;

export function isSupabaseConfigured(): boolean {
  return Boolean(import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY);
}

export function getSupabase(): Promise<SupabaseClient | null> {
  clientPromise ??= (async () => {
    const url = import.meta.env.VITE_SUPABASE_URL;
    const key = import.meta.env.VITE_SUPABASE_ANON_KEY;
    if (!url || !key) return null;
    try {
      const { createClient } = await import('@supabase/supabase-js');
      return createClient(url, key, { auth: { persistSession: true, autoRefreshToken: true } });
    } catch (err) {
      console.warn('[supabase] cliente indisponível; usando só o fallback local', err);
      return null;
    }
  })();
  return clientPromise;
}

/**
 * Garante uma sessão (anônima, se não houver outra). Devolve `false` em qualquer falha, sem lançar.
 * Um sucesso fica memorizado; uma falha não, para tentar de novo depois (ex.: ao voltar a conexão).
 */
export function ensureAnonymousSession(): Promise<boolean> {
  sessionPromise ??= (async () => {
    try {
      const supabase = await getSupabase();
      if (!supabase) return false;
      const { data, error } = await supabase.auth.getSession();
      if (!error && data.session) return true;
      const signIn = await supabase.auth.signInAnonymously();
      return !signIn.error;
    } catch {
      return false;
    }
  })().then((ok) => {
    if (!ok) sessionPromise = null;
    return ok;
  });
  return sessionPromise;
}

/** Só para testes: esquece o cliente e a sessão memorizados. */
export function resetSupabaseForTests() {
  clientPromise = null;
  sessionPromise = null;
}
