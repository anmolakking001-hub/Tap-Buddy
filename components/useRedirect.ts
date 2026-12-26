'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

/** Shows the ripple/check state for a moment, then navigates in the same tab (no popup blockers). */
export function useRedirect() {
  const [going, setGoing] = useState<string | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const reset = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setGoing(null);
  }, []);

  useEffect(() => {
    // Back button on iOS restores the frozen page: clear the check state.
    window.addEventListener('pageshow', reset);
    return () => {
      window.removeEventListener('pageshow', reset);
      timers.current.forEach(clearTimeout);
    };
  }, [reset]);

  const go = useCallback(
    (url: string, delay = 150) => {
      reset();
      setGoing(url);
      timers.current = [
        setTimeout(() => window.location.assign(url), delay),
        // downloads and app links can leave the page open
        setTimeout(() => setGoing(null), delay + 1200),
      ];
    },
    [reset],
  );

  return { going, go, reset };
}
