// features/production-monitoring/hooks/use-live-elapsed.ts
"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Ticks a server-provided elapsed-seconds value once per second. Each refetch
 * sends a fresh snapshot, which resets the local counter to the server value.
 */
export function useLiveElapsed(initialSeconds: number, enabled = true) {
  const [seconds, setSeconds] = useState(initialSeconds);
  const lastInitial = useRef(initialSeconds);

  useEffect(() => {
    if (lastInitial.current !== initialSeconds) {
      lastInitial.current = initialSeconds;
      setSeconds(initialSeconds);
    }
  }, [initialSeconds]);

  useEffect(() => {
    if (!enabled) return;
    const interval = window.setInterval(() => {
      setSeconds((current) => current + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [enabled]);

  return seconds;
}
