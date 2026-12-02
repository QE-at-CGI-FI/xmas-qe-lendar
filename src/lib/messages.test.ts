import { describe, expect, it } from 'vitest';
import { ALL_LANGS, DEFAULT_LANG, FALLBACK, HIDDEN_LANGS, LANGS, MESSAGES } from './messages';

describe('languages', () => {
  it('are the four of our team in the switcher, Savo hidden, English the default', () => {
    expect(LANGS).toEqual(['fi', 'en', 'sv', 'fr']);
    expect(HIDDEN_LANGS).toEqual(['savo']);
    expect(ALL_LANGS).toEqual(['fi', 'en', 'sv', 'fr', 'savo']);
    expect(DEFAULT_LANG).toBe('en');
    expect(FALLBACK).toEqual({ savo: 'fi' });
  });
});

describe.each(ALL_LANGS)('page texts in %s', (lang) => {
  const t = MESSAGES[lang];

  it('have a locale browsers know and a lang attribute for screen readers', () => {
    expect(Intl.DateTimeFormat.supportedLocalesOf([t.locale])).toEqual([t.locale]);
    expect(t.htmlLang).toMatch(/^[a-z]{2,3}(-[A-Za-z0-9]+)*$/);
  });

  it('name every language, including the hidden one', () => {
    expect(Object.keys(t.inLanguage).sort()).toEqual([...ALL_LANGS].sort());
    for (const name of Object.values(t.inLanguage)) expect(name.trim()).not.toBe('');
  });

  it('put the door number and date into door names', () => {
    expect(t.door(17)).toMatch(/\S+ 17$/);
    const locked = t.doorLocked(17, 'DATE');
    expect(locked.startsWith(t.door(17))).toBe(true); // the visible number is in the name
    expect(locked).toContain('DATE');
    expect(t.lockedTooltip('DATE')).toContain('DATE');
  });

  it('add door states as suffixes that read on after the date', () => {
    expect(t.openedSuffix).toMatch(/^, \S/);
    expect(t.comingSoonSuffix).toMatch(/^, \S/);
  });

  it('build whole countdown and notice sentences around the given words', () => {
    const [before, after] = t.opensIn('WHAT');
    expect(before.startsWith('WHAT ')).toBe(true);
    expect(before.endsWith(' ')).toBe(true);
    expect(after === '' || after.startsWith(' ')).toBe(true);
    expect(t.onlyAvailable('IN LANGUAGE')).toContain('IN LANGUAGE');
  });
});

describe('English page texts', () => {
  const t = MESSAGES.en;

  it('read naturally', () => {
    expect(t.door(3)).toBe('Door 3');
    expect(t.doorLocked(3, '3 December')).toBe('Door 3, opens 3 December at midnight Finnish time');
    expect(t.lockedTooltip('3 December')).toBe('Opens 3 December at 00:00 Finnish time');
    expect(t.opensIn('Door 4')).toEqual(['Door 4 opens in ', '']);
    expect(t.onlyAvailable(t.inLanguage.fi)).toBe('This door is only available in Finnish.');
  });
});

describe('Savo page texts', () => {
  it('count down the Savo way', () => {
    expect(MESSAGES.savo.opensIn('Luukku 4')).toEqual(['Luukku 4 aukee ', ' piästä']);
  });
});

describe('Finnish page texts', () => {
  const t = MESSAGES.fi;

  it('put the countdown time in the middle of the sentence', () => {
    expect(t.door(3)).toBe('Luukku 3');
    expect(t.opensIn('Luukku 4')).toEqual(['Luukku 4 aukeaa ', ' kuluttua']);
    expect(t.onlyAvailable(t.inLanguage.en)).toBe('Tämä luukku on saatavilla vain englanniksi.');
  });
});
