import { useCallback, useEffect, useState } from 'react';
import { parseFinnishDateTime } from './calendar';

/**
 * Time travel for local previews: `?now=2026-12-12T00:00` (Finnish time).
 * The clock keeps ticking from there, so you can watch a midnight unlock.
 * Ignored in production builds.
 */
function clockOffset(): number {
  if (!import.meta.env.DEV) return 0;
  const value = new URLSearchParams(window.location.search).get('now');
  const target = value ? parseFinnishDateTime(value) : null;
  return target === null ? 0 : target - Date.now();
}

export function useNow(): number {
  const [offset] = useState(clockOffset);
  const [now, setNow] = useState(() => Date.now() + offset);
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now() + offset), 1000);
    return () => window.clearInterval(id);
  }, [offset]);
  return now;
}

const OPENED_KEY = 'xmas-qe-lendar:opened';

/** Doors this viewer has already opened. Kept in this browser only. */
export function useOpenedDoors(): [Set<number>, (door: number) => void] {
  const [opened, setOpened] = useState<Set<number>>(() => {
    try {
      return new Set(JSON.parse(localStorage.getItem(OPENED_KEY) ?? '[]') as number[]);
    } catch {
      return new Set();
    }
  });

  const markOpened = useCallback((door: number) => {
    setOpened((prev) => {
      if (prev.has(door)) return prev;
      const next = new Set(prev).add(door);
      try {
        localStorage.setItem(OPENED_KEY, JSON.stringify([...next]));
      } catch {
        /* private mode or blocked storage: just don't remember */
      }
      return next;
    });
  }, []);

  return [opened, markOpened];
}
