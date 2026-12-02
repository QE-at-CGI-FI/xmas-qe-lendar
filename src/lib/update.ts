import { useEffect, useRef } from 'react';

/**
 * Picking up newly released doors without a manual refresh.
 *
 * Door texts are bundled into the page's script, and every deploy gives the
 * script a new hashed name (assets/index-<hash>.js). So the page asks the server
 * for its own index.html now and then: if that points to a different script,
 * a newer calendar has been published, and the page reloads itself, but only
 * while no door or dialog is open, so nobody loses what they are reading.
 */

/** The bundled module script an index.html loads, e.g. "./assets/index-BQQUdwAr.js". */
export function moduleScriptSrc(html: string): string | null {
  for (const tag of html.match(/<script\b[^>]*>/gi) ?? []) {
    if (/\btype=["']module["']/i.test(tag)) {
      const src = tag.match(/\bsrc=["']([^"']+)["']/i)?.[1];
      if (src) return src;
    }
  }
  return null;
}

/** Reloading the page, kept behind an object so tests can watch it. */
export const page = {
  reload: () => window.location.reload(),
};

/** Checks often while a door is open on the clock but its text hasn't reached this page. */
const WAITING_MS = 2 * 60 * 1000;
/** Otherwise checks now and then, which also brings in fixes to released doors. */
const IDLE_MS = 30 * 60 * 1000;

async function newerVersionPublished(current: string): Promise<boolean> {
  try {
    const url = window.location.origin + window.location.pathname;
    const response = await fetch(url, { cache: 'no-store' });
    if (!response.ok) return false;
    const latest = moduleScriptSrc(await response.text());
    return latest !== null && latest !== current;
  } catch {
    return false; // offline or blocked: try again later
  }
}

/**
 * Reloads the page when a newer version has been published.
 * `waiting`: some unlocked door has no content yet, so check often.
 * `busy`: a door or dialog is open, so hold the reload until it closes.
 */
export function useAutoUpdate(waiting: boolean, busy: boolean): void {
  const updateReady = useRef(false);
  const busyRef = useRef(busy);
  busyRef.current = busy;

  // Reload as soon as nothing is open any more.
  useEffect(() => {
    if (!busy && updateReady.current) page.reload();
  }, [busy]);

  useEffect(() => {
    if (import.meta.env.DEV) return; // the dev server reloads by itself
    const current = document.querySelector('script[type="module"][src]')?.getAttribute('src');
    if (!current) return;

    let cancelled = false;
    const check = async () => {
      if (updateReady.current || document.visibilityState !== 'visible') return;
      if (!(await newerVersionPublished(current)) || cancelled) return;
      updateReady.current = true;
      if (!busyRef.current) page.reload();
    };
    const onVisible = () => {
      if (document.visibilityState === 'visible') void check();
    };

    const id = window.setInterval(check, waiting ? WAITING_MS : IDLE_MS);
    document.addEventListener('visibilitychange', onVisible);
    if (waiting) void check();
    return () => {
      cancelled = true;
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [waiting]);
}
