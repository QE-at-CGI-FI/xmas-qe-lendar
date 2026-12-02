// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { I18nContext, isLang, MESSAGES, useI18n, useLangState } from './i18n';

const KEY = 'xmas-qe-lendar:lang';

function setBrowserLanguages(languages: string[] | undefined, language = 'en-US') {
  vi.spyOn(navigator, 'languages', 'get').mockReturnValue(languages as string[]);
  vi.spyOn(navigator, 'language', 'get').mockReturnValue(language);
}

afterEach(() => {
  vi.restoreAllMocks();
  window.history.replaceState(null, '', '/');
  document.documentElement.lang = '';
});

describe('isLang', () => {
  it('accepts only our language codes', () => {
    expect(isLang('savo')).toBe(true);
    expect(isLang('de')).toBe(false);
    expect(isLang(undefined)).toBe(false);
    expect(isLang(['fi'])).toBe(false);
  });
});

describe('the language of the page', () => {
  it('follows the browser on a first visit and sets the lang attribute', () => {
    setBrowserLanguages(['sv-FI', 'fi']);
    const { result } = renderHook(() => useLangState());
    expect(result.current.lang).toBe('sv');
    expect(result.current.t).toBe(MESSAGES.sv);
    expect(document.documentElement.lang).toBe('sv');
  });

  it('uses the single browser language when the list of languages is missing', () => {
    setBrowserLanguages(undefined, 'fr-FR');
    expect(renderHook(() => useLangState()).result.current.lang).toBe('fr');
  });

  it('remembers what the viewer picks, and uses it on the next visit', () => {
    setBrowserLanguages(['en-GB']);
    const first = renderHook(() => useLangState());
    act(() => first.result.current.setLang('fi'));
    expect(first.result.current.lang).toBe('fi');
    expect(document.documentElement.lang).toBe('fi');
    expect(localStorage.getItem(KEY)).toBe('fi');
    expect(renderHook(() => useLangState()).result.current.lang).toBe('fi');
  });

  it('drops ?lang= from the address once the viewer picks, keeping everything else', () => {
    setBrowserLanguages(['en-GB']);
    window.history.replaceState(null, '', '/cal/?now=2026-12-12&lang=savo#door');
    const { result } = renderHook(() => useLangState());
    expect(result.current.lang).toBe('savo');
    expect(document.documentElement.lang).toBe('fi-x-savo');
    const replace = vi.spyOn(window.history, 'replaceState');
    act(() => result.current.setLang('en'));
    expect(window.location.pathname + window.location.search + window.location.hash).toBe('/cal/?now=2026-12-12#door');
    expect(replace).toHaveBeenCalledTimes(1);
  });

  it('leaves the address alone when it has no ?lang=', () => {
    setBrowserLanguages(['en-GB']);
    const replace = vi.spyOn(window.history, 'replaceState');
    const { result } = renderHook(() => useLangState());
    act(() => result.current.setLang('sv'));
    expect(replace).not.toHaveBeenCalled();
  });

  it('still works when the browser blocks storage', () => {
    setBrowserLanguages(['fi-FI']);
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    const { result } = renderHook(() => useLangState());
    expect(result.current.lang).toBe('fi');
    act(() => result.current.setLang('fr'));
    expect(result.current.lang).toBe('fr');
  });
});

describe('the language context', () => {
  it('is English with a harmless setter when nothing provides it', () => {
    const { result } = renderHook(() => useI18n());
    expect(result.current.lang).toBe('en');
    expect(result.current.t).toBe(MESSAGES.en);
    expect(() => result.current.setLang('fi')).not.toThrow();
    expect(I18nContext).toBeDefined();
  });
});
