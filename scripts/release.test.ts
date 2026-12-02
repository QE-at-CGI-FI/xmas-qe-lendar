import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

const script = path.join(path.dirname(fileURLToPath(import.meta.url)), 'release.mjs');
let root: string;

/** Writes files into the scratch folder: { 'upcoming/03/index.md': '…' }. */
function files(tree: Record<string, string>) {
  for (const [file, text] of Object.entries(tree)) {
    fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    fs.writeFileSync(path.join(root, file), text);
  }
}
const read = (file: string) => fs.readFileSync(path.join(root, file), 'utf8');
const has = (file: string) => fs.existsSync(path.join(root, file));
const listed = (dir: string) => (has(dir) ? fs.readdirSync(path.join(root, dir)).sort() : []);

function release(...args: string[]) {
  const run = spawnSync(process.execPath, [script, ...args], { env: { ...process.env, RELEASE_ROOT: root }, encoding: 'utf8' });
  return { status: run.status, out: run.stdout, err: run.stderr };
}

const done = (title: string) => `---\ntitle: ${title}\n---\nText\n`;
const draft = (title: string) => `---\ntitle: ${title}\ndraft: true\n---\nText\n`;

beforeEach(() => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), 'release-test-'));
});
afterEach(() => fs.rmSync(root, { recursive: true, force: true }));

describe('releasing a door by hand', () => {
  it('copies the texts in every language and the door’s files into the site', () => {
    files({
      'upcoming/03/index.md': done('Three'),
      'upcoming/03/index.fi.md': done('Kolme'),
      'upcoming/03/index.savo.md': done('Kolome'),
      'upcoming/03/photo.png': 'png',
      'upcoming/03/extra/notes.txt': 'notes',
      'upcoming/03/.DS_Store': 'junk',
    });
    const { status, out } = release('3');
    expect(status).toBe(0);
    expect(read('src/content/days/03.md')).toBe(done('Three'));
    expect(read('src/content/days/03.fi.md')).toBe(done('Kolme'));
    expect(read('src/content/days/03.savo.md')).toBe(done('Kolome'));
    expect(listed('src/content/days')).toEqual(['03.fi.md', '03.md', '03.savo.md']);
    expect(listed('public/days/03')).toEqual(['extra', 'photo.png']);
    expect(read('public/days/03/extra/notes.txt')).toBe('notes');
    expect(out).toContain('Door 3 released:\n  src/content/days/03.fi.md\n');
    expect(out).toContain('public/days/03/');
    expect(out).toContain('git commit -m "Release door 3" && git push');
  });

  it('makes no files folder for a door with only text', () => {
    files({ 'upcoming/12/index.md': done('Twelve') });
    expect(release('12').status).toBe(0);
    expect(read('src/content/days/12.md')).toBe(done('Twelve'));
    expect(has('public/days/12')).toBe(false);
  });

  it('needs index.md: a door is not written until its English original is', () => {
    files({ 'upcoming/12/index.fi.md': done('Kaksitoista') });
    expect(release('12').status).toBe(1);
    expect(has('src/content/days')).toBe(false);
  });

  it('refuses a door that is still a draft in any language, unless forced', () => {
    files({ 'upcoming/03/index.md': done('Three'), 'upcoming/03/index.fi.md': draft('Kolme') });
    const refused = release('3');
    expect(refused.status).toBe(1);
    expect(refused.err).toContain('Door 3 is still marked "draft: true" in index.fi.md');
    expect(has('src/content/days')).toBe(false);

    expect(release('3', '--force').status).toBe(0);
    expect(read('src/content/days/03.fi.md')).toBe(draft('Kolme'));
  });

  it('only counts a line that says exactly draft: true', () => {
    files({ 'upcoming/03/index.md': '---\ntitle: x\ndraft: false\nnotes: draft: true later\n---\n' });
    expect(release('3').status).toBe(0);
    files({ 'upcoming/04/index.md': '---\ntitle: x\ndraft:   true  \n---\n' });
    expect(release('4').status).toBe(1);
  });

  it('says so when the door has not been written', () => {
    const { status, err } = release('5');
    expect(status).toBe(1);
    expect(err).toContain('Nothing to release: upcoming/05/index.md does not exist.');
  });

  it('accepts doors 1 to 25 only', () => {
    files({ 'upcoming/25/index.md': done('Party') });
    expect(release('25').status).toBe(0);
    expect(read('src/content/days/25.md')).toBe(done('Party'));
    for (const bad of [[], ['0'], ['26'], ['2.5'], ['three']]) {
      const { status, err } = release(...bad);
      expect(status).toBe(1);
      expect(err).toContain('Usage: npm run release -- <door 1-25> [--force]');
    }
  });
});

describe('releasing what is due (the evening pipeline)', () => {
  beforeEach(() => {
    files({
      'upcoming/02/index.md': done('Two'),
      'upcoming/03/index.md': done('Three'),
      'upcoming/04/index.md': done('Four'),
      'upcoming/24/index.md': draft('Christmas Eve'),
      'upcoming/25/index.md': done('Party'),
    });
  });

  it('releases nothing new before 23:25 on the evening before', () => {
    const { status, out } = release('--due', '--now=2026-12-02T23:24');
    expect(status).toBe(0);
    expect(out).toContain('Door 2: src/content/days/02.md');
    expect(out).toContain('1 door(s) copied in.');
    expect(has('src/content/days/03.md')).toBe(false);
  });

  it('releases the next door from 23:25, and every earlier one again', () => {
    const { out } = release('--due', '--now=2026-12-02T23:25');
    expect(listed('src/content/days')).toEqual(['02.md', '03.md']);
    expect(out).toContain('2 door(s) copied in.');
  });

  it('can look further ahead when asked', () => {
    release('--due', '--now=2026-12-02T23:00', '--window-minutes=60');
    expect(listed('src/content/days')).toEqual(['02.md', '03.md']);
  });

  it('skips a door still marked as draft, and says why', () => {
    const { out } = release('--due', '--now=2026-12-23T23:30');
    expect(out).toContain('Door 24: not released, still "draft: true" in index.md.');
    expect(listed('src/content/days')).toEqual(['02.md', '03.md', '04.md']);
    expect(out).toContain('3 door(s) copied in.');
  });

  it('releases the new year door on New Year’s Eve', () => {
    release('--due', '--now=2026-12-31T23:30');
    expect(listed('src/content/days')).toContain('25.md');
  });

  it('uses the real clock when no time is given', () => {
    fs.rmSync(path.join(root, 'upcoming'), { recursive: true });
    files({ 'upcoming/01/index.md': done('One') });
    const { out } = release('--due');
    expect(out).toContain('Door 1: src/content/days/01.md');
  });

  it('says when there is nothing to do', () => {
    fs.rmSync(path.join(root, 'upcoming'), { recursive: true });
    fs.mkdirSync(path.join(root, 'upcoming'));
    const { status, out } = release('--due', '--now=2026-12-10T12:00');
    expect(status).toBe(0);
    expect(out).toContain('No doors due.');
  });

  it('refuses a time it cannot read', () => {
    const { status, err } = release('--due', '--now=tonight');
    expect(status).toBe(1);
    expect(err).toContain('Could not read --now. Use Finnish time like 2026-12-01T23:10.');
    expect(has('src/content/days')).toBe(false);
  });
});
