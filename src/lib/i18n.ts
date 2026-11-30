import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { NEW_YEAR_DOOR, TIME_ZONE, unlockTime } from './calendar';
import { ALL_LANGS, DEFAULT_LANG, LANGS, MESSAGES, type Lang, type Messages } from './messages';

export { ALL_LANGS, LANGS, MESSAGES, type Lang, type Messages };

const LANG_KEY = 'xmas-qe-lendar:lang';

export function isLang(value: unknown): value is Lang {
  return typeof value === 'string' && (ALL_LANGS as readonly string[]).includes(value);
}

/**
 * Picks the language: a ?lang= link, then the viewer's earlier choice
 * (remembered in this browser, like opened doors), then the browser's
 * language if it is one of ours, otherwise English.
 */
export function detectLang(search: string, stored: string | null, browserLanguages: readonly string[]): Lang {
  const fromUrl = new URLSearchParams(search).get('lang');
  if (isLang(fromUrl)) return fromUrl;
  if (isLang(stored)) return stored;
  for (const tag of browserLanguages) {
    const base = tag.toLowerCase().split('-')[0];
    if ((LANGS as readonly string[]).includes(base)) return base as Lang;
  }
  return DEFAULT_LANG;
}

/** A door's date in the given language: "12 December", "12. joulukuuta", "1er janvier 2027"… */
export function doorDate(door: number, lang: Lang): string {
  const formatted = new Intl.DateTimeFormat(MESSAGES[lang].locale, {
    timeZone: TIME_ZONE,
    day: 'numeric',
    month: 'long',
    ...(door === NEW_YEAR_DOOR ? { year: 'numeric' } : {}),
  }).format(unlockTime(door));
  // French writes the first of the month as an ordinal: "1er janvier".
  return lang === 'fr' ? formatted.replace(/^1 /, '1er ') : formatted;
}

export interface I18n {
  lang: Lang;
  t: Messages;
  setLang: (lang: Lang) => void;
}

export const I18nContext = createContext<I18n>({ lang: DEFAULT_LANG, t: MESSAGES[DEFAULT_LANG], setLang: () => {} });

export function useI18n(): I18n {
  return useContext(I18nContext);
}

function readStoredLang(): string | null {
  try {
    return localStorage.getItem(LANG_KEY);
  } catch {
    return null;
  }
}

/** Language state for the app root: follows the browser until the viewer picks one, then remembers it. */
export function useLangState(): I18n {
  const [lang, setLangState] = useState<Lang>(() =>
    detectLang(window.location.search, readStoredLang(), navigator.languages ?? [navigator.language]),
  );

  useEffect(() => {
    document.documentElement.lang = MESSAGES[lang].htmlLang;
  }, [lang]);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      localStorage.setItem(LANG_KEY, next);
    } catch {
      /* not remembered, that's fine */
    }
    // Drop a ?lang= from the address so it doesn't override the choice on reload.
    const url = new URL(window.location.href);
    if (url.searchParams.has('lang')) {
      url.searchParams.delete('lang');
      window.history.replaceState(null, '', url);
    }
  }, []);

  return { lang, t: MESSAGES[lang], setLang };
}
