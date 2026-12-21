import { useEffect, useRef, useState } from 'react';

const prefersLessMotion = () =>
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

// Counts the money wasted since the page opened. It uses the real time that
// passed, not the number of ticks, because browsers slow timers in hidden tabs.
export function useBurnedMoney(perSecond) {
  const [burned, setBurned] = useState(0);
  const lastTick = useRef(null);

  useEffect(() => {
    lastTick.current = performance.now();
    const timer = setInterval(
      () => {
        const now = performance.now();
        const seconds = (now - lastTick.current) / 1000;
        lastTick.current = now;
        setBurned((total) => total + perSecond * seconds);
      },
      prefersLessMotion() ? 2000 : 100,
    );
    return () => clearInterval(timer);
  }, [perSecond]);

  return burned;
}
