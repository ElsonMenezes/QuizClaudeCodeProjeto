/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** URL do projeto Supabase. Ausente = app só com o fallback local. */
  readonly VITE_SUPABASE_URL?: string;
  /** Chave PÚBLICA (anon/publishable). Nunca a service_role. */
  readonly VITE_SUPABASE_ANON_KEY?: string;
  readonly VITE_SITE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
