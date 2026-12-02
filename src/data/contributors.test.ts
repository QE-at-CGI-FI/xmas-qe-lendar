import { afterEach, describe, expect, it, vi } from 'vitest';
import { CONTRIBUTORS, shuffle } from './contributors';

afterEach(() => vi.restoreAllMocks());

describe('contributors', () => {
  it('each have a name and a title, and nobody is listed twice', () => {
    for (const { name, title } of CONTRIBUTORS) {
      expect(name.trim()).not.toBe('');
      expect(title).toMatch(/ at CGI$/);
    }
    expect(new Set(CONTRIBUTORS.map((c) => c.name)).size).toBe(CONTRIBUTORS.length);
  });
});

describe('shuffle', () => {
  it('swaps from the end, each item with one at or before it (Fisher–Yates)', () => {
    expect(shuffle(['a', 'b', 'c', 'd'], () => 0)).toEqual(['b', 'c', 'd', 'a']);
    expect(shuffle(['a', 'b', 'c', 'd'], () => 0.999)).toEqual(['a', 'b', 'c', 'd']);
    expect(shuffle(['a', 'b', 'c', 'd'], () => 0.5)).toEqual(['a', 'd', 'b', 'c']);
  });

  it('uses Math.random by default and leaves the original list as it was', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const original = ['a', 'b', 'c'];
    expect(shuffle(original)).toEqual(['b', 'c', 'a']);
    expect(original).toEqual(['a', 'b', 'c']);
  });

  it('handles lists of one and none', () => {
    expect(shuffle(['only'])).toEqual(['only']);
    expect(shuffle([])).toEqual([]);
  });
});
