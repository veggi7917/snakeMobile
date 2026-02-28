import { useEffect, useRef } from 'react';

type GameLoopOptions = {
  enabled: boolean;
  intervalMs: number;
  onTick: () => void;
};

export function useGameLoop({ enabled, intervalMs, onTick }: GameLoopOptions): void {
  const onTickRef = useRef(onTick);

  useEffect(() => {
    onTickRef.current = onTick;
  }, [onTick]);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    let rafId = 0;
    let lastTs = 0;
    let acc = 0;

    const loop = (ts: number) => {
      if (lastTs === 0) {
        lastTs = ts;
      }

      const delta = ts - lastTs;
      lastTs = ts;
      acc += delta;

      while (acc >= intervalMs) {
        onTickRef.current();
        acc -= intervalMs;
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
    };
  }, [enabled, intervalMs]);
}
