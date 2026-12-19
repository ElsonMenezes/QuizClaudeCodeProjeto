import { act, renderHook } from '@testing-library/react';

import { TIMER_DURATION_MS } from './types';
import { useTimer, type UseTimerOptions } from './useTimer';

function setup(initial: Partial<UseTimerOptions> = {}) {
  const onExpire = vi.fn();
  const props: UseTimerOptions = {
    durationMs: TIMER_DURATION_MS.normal,
    running: true,
    resetKey: 'q1',
    onExpire,
    ...initial,
  };
  const hook = renderHook((p: UseTimerOptions) => useTimer(p), { initialProps: props });
  const rerender = (changes: Partial<UseTimerOptions>) => {
    Object.assign(props, changes);
    hook.rerender({ ...props });
  };
  return { ...hook, onExpire, rerender };
}

const advance = (ms: number) =>
  act(() => {
    vi.advanceTimersByTime(ms);
  });

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

describe('useTimer', () => {
  it('conta regressivamente e expira uma única vez aos 20s no modo normal (CA-02)', () => {
    const { result, onExpire } = setup();
    expect(result.current.remainingMs).toBe(20_000);

    advance(10_000);
    expect(result.current.remainingMs).toBe(10_000);
    expect(onExpire).not.toHaveBeenCalled();

    advance(10_000);
    expect(result.current.remainingMs).toBe(0);
    expect(onExpire).toHaveBeenCalledTimes(1);

    advance(5_000);
    expect(onExpire).toHaveBeenCalledTimes(1);
  });

  it('o modo estendido dá 40s', () => {
    const { onExpire } = setup({ durationMs: TIMER_DURATION_MS.estendido });
    advance(39_800);
    expect(onExpire).not.toHaveBeenCalled();
    advance(200);
    expect(onExpire).toHaveBeenCalledTimes(1);
  });

  it('sem limite nunca expira, mas mede o tempo (modo desligado)', () => {
    const { result, onExpire } = setup({ durationMs: TIMER_DURATION_MS.desligado });
    advance(120_000);
    expect(onExpire).not.toHaveBeenCalled();
    expect(result.current.remainingMs).toBeNull();
    expect(result.current.getElapsedMs()).toBe(120_000);
  });

  it('não corre enquanto pausado (feedback) e retoma de onde parou (CA-02)', () => {
    const { result, rerender, onExpire } = setup();
    advance(5_000);
    rerender({ running: false });
    expect(result.current.getElapsedMs()).toBe(5_000);

    advance(60_000);
    expect(result.current.getElapsedMs()).toBe(5_000);
    expect(onExpire).not.toHaveBeenCalled();

    rerender({ running: true });
    advance(3_000);
    expect(result.current.getElapsedMs()).toBe(8_000);
  });

  it('getElapsedMs é exato entre os ticks', () => {
    const { result } = setup({ tickMs: 1000 });
    advance(1_500);
    expect(result.current.elapsedMs).toBe(1_000);
    expect(result.current.getElapsedMs()).toBe(1_500);
  });

  it('trocar a chave com o cronômetro pausado zera para a próxima pergunta', () => {
    const { result, rerender } = setup();
    advance(7_000);
    rerender({ running: false });
    rerender({ resetKey: 'q2', running: true });
    expect(result.current.remainingMs).toBe(20_000);
    advance(2_000);
    expect(result.current.getElapsedMs()).toBe(2_000);
  });

  it('trocar a chave com o cronômetro rodando reinicia a contagem', () => {
    const { result, rerender, onExpire } = setup();
    advance(15_000);
    rerender({ resetKey: 'q2' });
    expect(result.current.getElapsedMs()).toBe(0);
    advance(10_000);
    expect(onExpire).not.toHaveBeenCalled();
    expect(result.current.remainingMs).toBe(10_000);
  });

  it('para de contar ao desmontar', () => {
    const { unmount, onExpire } = setup();
    unmount();
    advance(30_000);
    expect(onExpire).not.toHaveBeenCalled();
  });
});
