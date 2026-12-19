// Sorteio das perguntas da partida (RN-03).
import type { Question } from './types';

/** Gerador de números em [0, 1), como `Math.random`. Injetável para testes. */
export type Rng = () => number;

export const QUESTIONS_PER_GAME = 10;

/** Fisher–Yates sobre uma cópia; não altera a entrada. */
export function shuffle<T>(items: readonly T[], rng: Rng = Math.random): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j] as T, out[i] as T];
  }
  return out;
}

/**
 * Sorteia até `count` perguntas distintas (por id) do conjunto, em ordem aleatória.
 * Com menos perguntas que `count`, usa todas (RN-03).
 */
export function drawQuestions(
  pool: readonly Question[],
  rng: Rng = Math.random,
  count: number = QUESTIONS_PER_GAME,
): Question[] {
  const unique = [...new Map(pool.map((q) => [q.id, q])).values()];
  return shuffle(unique, rng).slice(0, count);
}

/** RNG determinístico (mulberry32) para testes e reprodução. */
export function createSeededRng(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
