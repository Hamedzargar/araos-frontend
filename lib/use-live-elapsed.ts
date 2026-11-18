"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Ticks a server-provided elapsed-seconds value once per second. While running,
 * refetches never move the counter backwards (server snapshots can lag); when
 * the batch stops/completes, the counter snaps to the frozen server value.
 */
export function useLiveElapsed(initialSeconds: number, enabled = true) {
  const [seconds, setSeconds] = useState(initialSeconds);
  const lastInitial = useRef(initialSeconds);

  useEffect(() => {
    if (lastInitial.current !== initialSeconds) {
      lastInitial.current = initialSeconds;
      setSeconds((current) =>
        enabled ? Math.max(current, initialSeconds) : initialSeconds
      );
    }
  }, [initialSeconds, enabled]);

  useEffect(() => {
    if (!enabled) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSeconds(initialSeconds);
      return;
    }
    const interval = window.setInterval(() => {
      setSeconds((current) => current + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [enabled, initialSeconds]);

  return seconds;
}
