import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { draftDoors } from '../src/lib/drafts';

// Drafts live in the private upcoming/ folder: present on our machines, maybe not in CI.
const upcoming = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../upcoming');
const folders = fs.existsSync(upcoming)
  ? fs.readdirSync(upcoming).filter((name) => /^\d+$/.test(name) && fs.existsSync(path.join(upcoming, name)))
  : [];

describe('draft preview', () => {
  it('has every door folder in upcoming/ that has texts, by number', () => {
    const withTexts = folders.filter((f) => fs.readdirSync(path.join(upcoming, f)).some((n) => /^index(\.[a-z]+)?\.md$/.test(n)));
    expect(Object.keys(draftDoors).map(Number).sort((a, b) => a - b)).toEqual(withTexts.map(Number).sort((a, b) => a - b));
  });

  it('has each door in the languages its folder has', () => {
    for (const folder of folders) {
      const langs = fs
        .readdirSync(path.join(upcoming, folder))
        .map((n) => n.match(/^index(?:\.([a-z]+))?\.md$/))
        .filter((m): m is RegExpMatchArray => m !== null)
        .map((m) => m[1] ?? 'en')
        .sort();
      expect(Object.keys(draftDoors[Number(folder)] ?? {}).sort(), `upcoming/${folder}`).toEqual(langs);
    }
  });

  it("points each draft's own files to its folder in upcoming/", () => {
    for (const folder of folders) {
      for (const version of Object.values(draftDoors[Number(folder)] ?? {})) {
        for (const [, src] of version.html.matchAll(/src="(?!https?:)([^"]+)"/g)) {
          expect(src.startsWith(`/upcoming/${folder}/`), `${src} in upcoming/${folder}`).toBe(true);
        }
      }
    }
  });
});
