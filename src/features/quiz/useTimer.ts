// Cronômetro pausável por pergunta (RN-08). Mede o tempo gasto mesmo sem limite (modo `desligado`),
// para registrar `timeMs` em cada resposta.
import { useCallback, useEffect, useEffectEvent, useRef, useState } from 'react';

export interface UseTimerOptions {
  /** Limite por pergunta em ms; `null` = sem limite (nunca expira). */
  durationMs: number | null;
  /** `false` pausa a contagem (ex.: durante o feedback). */
  running: boolean;
  /** Mudar este valor zera a contagem (ex.: id da pergunta atual). */
  resetKey: unknown;
  /** Chamado uma vez quando o tempo acaba. */
  onExpire: () => void;
  tickMs?: number;
}

export interface TimerState {
  elapsedMs: number;
  /** `null` quando não há limite. */
  remainingMs: number | null;
  /** Tempo exato decorrido agora; use em handlers para registrar `timeMs`. */
  getElapsedMs: () => number;
}

export function useTimer({
  durationMs,
  running,
  resetKey,
  onExpire,
  tickMs = 200,
}: UseTimerOptions): TimerState {
  /** Tempo acumulado em trechos já pausados. */
  const accumulatedRef = useRef(0);
  /** Início do trecho em andamento (`null` quando pausado). */
  const runStartRef = useRef<number | null>(null);
  const [elapsedMs, setElapsedMs] = useState(0);

  // Zera o valor exibido na mesma renderização em que a chave muda.
  const [prevKey, setPrevKey] = useState(resetKey);
  if (prevKey !== resetKey) {
    setPrevKey(resetKey);
    setElapsedMs(0);
  }

  const getElapsedMs = useCallback(() => {
    const start = runStartRef.current;
    return accumulatedRef.current + (start === null ? 0 : Date.now() - start);
  }, []);

  const fireExpire = useEffectEvent(onExpire);

  // Declarado antes do efeito de execução: numa troca de chave com o cronômetro já rodando,
  // reinicia o trecho atual a partir de agora.
  useEffect(() => {
    accumulatedRef.current = 0;
    if (runStartRef.current !== null) runStartRef.current = Date.now();
  }, [resetKey]);

  useEffect(() => {
    if (!running) return;
    runStartRef.current = Date.now();
    let expired = false;
    const id = setInterval(() => {
      const elapsed = getElapsedMs();
      setElapsedMs(elapsed);
      if (!expired && durationMs !== null && elapsed >= durationMs) {
        expired = true;
        fireExpire();
      }
    }, tickMs);
    return () => {
      clearInterval(id);
      const start = runStartRef.current;
      if (start !== null) accumulatedRef.current += Date.now() - start;
      runStartRef.current = null;
    };
  }, [running, durationMs, tickMs, getElapsedMs]);

  return {
    elapsedMs,
    remainingMs: durationMs === null ? null : Math.max(0, durationMs - elapsedMs),
    getElapsedMs,
  };
}
