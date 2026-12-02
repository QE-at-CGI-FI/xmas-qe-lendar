import { describe, expect, it } from 'vitest';
import { ALL_LANGS, detectLang, doorDate, MESSAGES } from './i18n';
import { fileLang, pickVersion, type DoorContent } from './content';

describe('language detection', () => {
  it("follows the browser's language on a first visit, English if it is not one of ours", () => {
    expect(detectLang('', null, ['fi-FI'])).toBe('fi');
    expect(detectLang('', null, ['de-DE', 'fr-CA'])).toBe('fr');
    expect(detectLang('', null, ['de-DE'])).toBe('en');
  });

  it("uses the viewer's remembered choice over the browser, and a ?lang= link over both", () => {
    expect(detectLang('', 'sv', ['fi-FI'])).toBe('sv');
    expect(detectLang('?lang=fr', 'sv', ['fi-FI'])).toBe('fr');
  });

  it('ignores languages we do not have', () => {
    expect(detectLang('?lang=de', 'xx', ['ja'])).toBe('en');
  });

  it('opens the hidden Savo version only with ?lang=savo, never from the browser language', () => {
    expect(detectLang('?lang=savo', null, ['en-GB'])).toBe('savo');
    expect(detectLang('', null, ['savo', 'fi-FI'])).toBe('fi');
  });
});

describe('translations', () => {
  it('have every text, non-empty, in every language, hidden ones included', () => {
    const keys = Object.keys(MESSAGES.en);
    for (const lang of ALL_LANGS) {
      expect(Object.keys(MESSAGES[lang]).sort()).toEqual([...keys].sort());
      for (const [key, value] of Object.entries(MESSAGES[lang])) {
        if (typeof value === 'string') expect(value, `${lang}.${key}`).not.toBe('');
      }
    }
  });

  it('show door dates the way each language writes them', () => {
    expect(doorDate(12, 'en')).toBe('12 December');
    expect(doorDate(12, 'fi')).toBe('12. joulukuuta');
    expect(doorDate(12, 'sv')).toBe('12 december');
    expect(doorDate(12, 'fr')).toBe('12 décembre');
    expect(doorDate(1, 'fr')).toBe('1er décembre');
    expect(doorDate(11, 'fr')).toBe('11 décembre');
    expect(doorDate(21, 'fr')).toBe('21 décembre');
    expect(doorDate(25, 'fr')).toBe('1er janvier 2027');
    expect(doorDate(25, 'fi')).toBe('1. tammikuuta 2027');
  });
});

describe('door content per language', () => {
  const version = (lang: DoorContent['lang']): DoorContent => ({ door: 1, lang, title: lang, draft: false, html: '' });

  it('reads the language from the file name, English by default', () => {
    expect(fileLang('../content/days/12.md')).toBe('en');
    expect(fileLang('../content/days/12.fi.md')).toBe('fi');
    expect(fileLang('upcoming/12/index.sv.md')).toBe('sv');
  });

  it("uses the viewer's language when translated, otherwise the English original", () => {
    expect(pickVersion({ en: version('en'), fi: version('fi') }, 'fi')?.lang).toBe('fi');
    expect(pickVersion({ en: version('en'), fi: version('fi') }, 'fr')?.lang).toBe('en');
    expect(pickVersion({ fi: version('fi') }, 'sv')?.lang).toBe('fi');
    expect(pickVersion(undefined, 'fi')).toBeUndefined();
  });

  it('shows Savo readers the Savo version, otherwise the Finnish one, otherwise English', () => {
    expect(pickVersion({ en: version('en'), fi: version('fi'), savo: version('savo') }, 'savo')?.lang).toBe('savo');
    expect(pickVersion({ en: version('en'), fi: version('fi') }, 'savo')?.lang).toBe('fi');
    expect(pickVersion({ en: version('en') }, 'savo')?.lang).toBe('en');
    expect(fileLang('../content/days/01.savo.md')).toBe('savo');
  });
});

describe('contributors list', () => {
  it('shuffles into a new order but keeps every person exactly once', async () => {
    const { CONTRIBUTORS, shuffle } = await import('../data/contributors');
    const names = CONTRIBUTORS.map((c) => c.name);
    let seed = 0.42;
    const random = () => (seed = (seed * 9301 + 49297) % 233280 / 233280);
    const mixed = shuffle(names, random);
    expect([...mixed].sort()).toEqual([...names].sort());
    expect(mixed).not.toEqual(names);
    expect(names).toHaveLength(14);
  });
});

describe('Jingle Bells easter egg', () => {
  it('starts on the Konami code, also after a wrong start, with any letter case', async () => {
    const { KONAMI, createSequenceMatcher } = await import('./easterEgg');
    const matches = createSequenceMatcher(KONAMI);
    const typed = ['x', 'ArrowUp', ...KONAMI.slice(0, -2), 'B', 'A'].map(matches);
    expect(typed.at(-1)).toBe(true);
    expect(typed.slice(0, -1)).not.toContain(true);
  });

  it('starts on the 7th click in a row on the same locked door, not on mixed or slow clicks', async () => {
    const { createClickCounter } = await import('./easterEgg');
    const click = createClickCounter(7, 2500);
    expect([1, 2, 3, 4, 5, 6].map((i) => click(3, i * 500))).not.toContain(true);
    expect(click(3, 3500)).toBe(true);

    const mixed = createClickCounter(7, 2500);
    const doors = [3, 3, 3, 9, 3, 3, 3, 3];
    expect(doors.map((d, i) => mixed(d, i * 500))).not.toContain(true);

    const slow = createClickCounter(7, 2500);
    expect(Array.from({ length: 7 }, (_, i) => slow(3, i * 3000))).not.toContain(true);
  });

  it('plays the whole Jingle Bells chorus twice, about 20 seconds', async () => {
    const { MELODY, TUNE_SECONDS } = await import('./easterEgg');
    expect(MELODY.reduce((sum, [, beats]) => sum + beats, 0)).toBe(64);
    expect(TUNE_SECONDS).toBeGreaterThan(18);
    expect(TUNE_SECONDS).toBeLessThan(26);
  });
});
