// Leitura/escrita versionada no localStorage, chave única `ccquiz:v1` (PRD §8.4).
// Valor inválido (JSON quebrado ou fora do schema) → estado padrão, que sobrescreve o valor.
// Sem localStorage (modo privado, cota cheia), o app segue com o estado em memória.
import { defaultProgress } from '../features/quiz/progression';
import { MAX_PENDING_ATTEMPTS, StoredStateSchema, type StoredState } from './schemas';

export const STORAGE_KEY = 'ccquiz:v1';

export function defaultStoredState(): StoredState {
  return {
    version: 1,
    progress: defaultProgress(),
    settings: { timerMode: 'normal', theme: 'system' },
    pendingAttempts: [],
  };
}

function readRaw(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export function saveState(state: StoredState): void {
  try {
    const trimmed = {
      ...state,
      pendingAttempts: state.pendingAttempts.slice(-MAX_PENDING_ATTEMPTS),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
  } catch {
    // Sem armazenamento disponível: o estado continua só em memória.
  }
}

export function loadState(): StoredState {
  const raw = readRaw();
  if (raw === null) return defaultStoredState();

  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    json = undefined;
  }
  const parsed = StoredStateSchema.safeParse(json);
  if (!parsed.success) {
    const fallback = defaultStoredState();
    saveState(fallback);
    return fallback;
  }
  // O Iniciante está sempre liberado (RN-02).
  parsed.data.progress.iniciante.unlocked = true;
  return parsed.data;
}

/** Lê, aplica a mudança e grava o estado inteiro (progresso, configurações e fila juntos). */
export function updateState(update: (state: StoredState) => StoredState): StoredState {
  const next = update(loadState());
  saveState(next);
  return next;
}
