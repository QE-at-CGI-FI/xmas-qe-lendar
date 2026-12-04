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

/** The doors stored in this browser, by any tab. Anything unreadable counts as none. */
function readStoredDoors(): number[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(OPENED_KEY) ?? '[]');
    return Array.isArray(value) ? value.filter((door): door is number => typeof door === 'number') : [];
  } catch {
    return [];
  }
}

/** `doors` plus whatever `more` adds, or `doors` itself when nothing is new. */
function withDoors(doors: Set<number>, more: Iterable<number>): Set<number> {
  const next = new Set([...doors, ...more]);
  return next.size === doors.size ? doors : next;
}

/**
 * Doors this viewer has already opened. Kept in this browser only, and shared
 * by all its tabs: opening a door merges with what other tabs have stored
 * instead of writing over it, and doors opened in another tab show up here too.
 */
export function useOpenedDoors(): [Set<number>, (door: number) => void] {
  const [opened, setOpened] = useState<Set<number>>(() => new Set(readStoredDoors()));

  const markOpened = useCallback((door: number) => {
    setOpened((prev) => {
      const stored = readStoredDoors();
      const next = withDoors(new Set(stored), [...prev, door]);
      if (next.size !== stored.length) {
        try {
          localStorage.setItem(OPENED_KEY, JSON.stringify([...next]));
        } catch {
          /* private mode or blocked storage: just don't remember */
        }
      }
      return withDoors(prev, next);
    });
  }, []);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === OPENED_KEY) setOpened((prev) => withDoors(prev, readStoredDoors()));
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  return [opened, markOpened];
}
