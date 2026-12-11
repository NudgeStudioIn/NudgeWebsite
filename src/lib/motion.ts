import { useEffect, useRef } from "react";

/** Height of the fixed site header; scroll maths in several sections depend on it. */
export const NAV_HEIGHT = 80;

/**
 * Runs `callback` on every animation frame while `enabled`.
 * The latest callback is always used, so callers don't need to memoise it.
 */
export function useAnimationFrame(callback: (now: number) => void, enabled = true) {
  const cb = useRef(callback);

  useEffect(() => {
    cb.current = callback;
  });

  useEffect(() => {
    if (!enabled) return;
    let raf = 0;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      cb.current(now);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [enabled]);
}
