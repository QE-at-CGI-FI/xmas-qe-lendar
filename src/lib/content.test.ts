import { describe, expect, it } from 'vitest';
import { collectDoors, fileLang, parseDoor, parseFrontmatter, pickVersion, releasedDoors, type DoorContent } from './content';

describe('frontmatter', () => {
  it('splits key: value lines from the body', () => {
    expect(parseFrontmatter('---\ntitle: Hello\ndraft: true\n---\nBody text\n')).toEqual({
      meta: { title: 'Hello', draft: 'true' },
      body: 'Body text\n',
    });
  });

  it('keeps colons inside a value and strips quotes around it', () => {
    const { meta } = parseFrontmatter(`---\ntitle: "Bug of Christmas past: the 🎄 emoji"\nother: 'single'\n---\n`);
    expect(meta).toEqual({ title: 'Bug of Christmas past: the 🎄 emoji', other: 'single' });
  });

  it('trims keys and values, and skips lines without a key', () => {
    const { meta } = parseFrontmatter('---\n  title  :   Spaced   \njust text\n: no key\n---\nx');
    expect(meta).toEqual({ title: 'Spaced' });
  });

  it('reads frontmatter that ends the file, and keeps quotes inside a value', () => {
    expect(parseFrontmatter('---\ntitle: Only\n---')).toEqual({ meta: { title: 'Only' }, body: '' });
    expect(parseFrontmatter('---\ntitle: Say "hi" now\n---\n').meta.title).toBe('Say "hi" now');
  });

  it('reads files saved with Windows line endings', () => {
    expect(parseFrontmatter('---\r\ntitle: Windows\r\n---\r\nBody')).toEqual({ meta: { title: 'Windows' }, body: 'Body' });
  });

  it('treats a file without frontmatter as all body', () => {
    expect(parseFrontmatter('# Just markdown')).toEqual({ meta: {}, body: '# Just markdown' });
    expect(parseFrontmatter('text\n---\ntitle: x\n---\n')).toEqual({ meta: {}, body: 'text\n---\ntitle: x\n---\n' });
  });
});

describe('a door', () => {
  it('becomes html with its title, language and draft state', () => {
    const door = parseDoor(7, 'fi', '---\ntitle: Seitsemän\ndraft: true\n---\nHello **world**', '/days/07/');
    expect(door).toEqual({ door: 7, lang: 'fi', title: 'Seitsemän', draft: true, html: '<p>Hello <strong>world</strong></p>\n' });
  });

  it('is not a draft unless it says exactly draft: true', () => {
    expect(parseDoor(1, 'en', '---\ndraft: false\n---\n', '/').draft).toBe(false);
    expect(parseDoor(1, 'en', '---\ndraft: yes\n---\n', '/').draft).toBe(false);
    expect(parseDoor(1, 'en', 'no frontmatter', '/').draft).toBe(false);
  });

  it('gets a plain title when it has none', () => {
    expect(parseDoor(12, 'en', 'Body only', '/').title).toBe('Door 12');
  });

  it("points links and images to the door's own files at the asset base", () => {
    const md = [
      '![Team](./team.jpg) [notes](./notes.pdf)',
      '<img src="./a.png"> <img src=\'./b.png\'>',
      '[elsewhere](https://example.com/./x) and ./plain text',
    ].join('\n\n');
    const { html } = parseDoor(3, 'en', md, '/base/days/03/');
    expect(html).toContain('src="/base/days/03/team.jpg"');
    expect(html).toContain('href="/base/days/03/notes.pdf"');
    expect(html).toContain('<img src="/base/days/03/a.png">');
    expect(html).toContain("<img src='/base/days/03/b.png'>");
    expect(html).toContain('href="https://example.com/./x"');
    expect(html).toContain('and ./plain text');
  });
});

describe('file names', () => {
  it('give the language, English for the original', () => {
    expect(fileLang('../content/days/12.md')).toBe('en');
    expect(fileLang('../content/days/12.en.md')).toBe('en');
    expect(fileLang('upcoming/12/index.fr.md')).toBe('fr');
  });

  it('are not doors when they are not markdown or in a language we do not have', () => {
    expect(fileLang('../content/days/12.txt')).toBeNull();
    expect(fileLang('../content/days/12.md.bak')).toBeNull();
    expect(fileLang('../content/days/12.de.md')).toBeNull();
    expect(fileLang('../content/days/12.fi.sv.md')).toBeNull();
  });
});

describe('picking a version', () => {
  const v = (lang: DoorContent['lang']): DoorContent => ({ door: 1, lang, title: lang, draft: false, html: '' });

  it('falls back to whatever version exists when there is no English original', () => {
    expect(pickVersion({ sv: v('sv') }, 'fr')?.lang).toBe('sv');
    expect(pickVersion({}, 'fr')).toBeUndefined();
  });
});

describe('collecting doors', () => {
  const files = {
    '../content/days/03.md': '---\ntitle: Three\n---\n![x](./x.png)',
    '../content/days/03.fi.md': '---\ntitle: Kolme\n---\n',
    '../content/days/12.sv.md': '---\ntitle: Tolv\n---\n',
    '../content/days/readme.md': 'not a door',
    '../content/days/00.md': 'door zero does not exist',
    '../content/days/04.txt': 'not markdown',
  };
  const doors = collectDoors(files, /\/(\d+)(?:\.[a-z]+)?\.md$/, (folder) => `/days/${folder}/`);

  it('groups the languages of each door', () => {
    expect(Object.keys(doors)).toEqual(['3', '12']);
    expect(doors[3]?.en?.title).toBe('Three');
    expect(doors[3]?.fi?.title).toBe('Kolme');
    expect(doors[12]?.sv?.title).toBe('Tolv');
  });

  it("uses the door's folder as written for its files", () => {
    expect(doors[3]?.en?.html).toContain('src="/days/03/x.png"');
  });

  it('reads draft folders the same way', () => {
    const drafts = collectDoors(
      { '../../upcoming/16/index.md': 'a', '../../upcoming/16/index.fi.md': 'b', '../../upcoming/ideas/index.md': 'c' },
      /upcoming\/(\d+)\/index(?:\.[a-z]+)?\.md$/,
      (folder) => `/upcoming/${folder}/`,
    );
    expect(Object.keys(drafts)).toEqual(['16']);
    expect(Object.keys(drafts[16] ?? {}).sort()).toEqual(['en', 'fi']);
  });
});

describe('released doors', () => {
  it('are loaded from src/content/days, every door in all five languages, with files under days/NN/', () => {
    const numbers = Object.keys(releasedDoors).map(Number);
    expect(numbers.length).toBeGreaterThan(0);
    for (const door of numbers) {
      expect(Object.keys(releasedDoors[door] ?? {}).sort()).toEqual(['en', 'fi', 'fr', 'savo', 'sv']);
      expect(releasedDoors[door]?.en?.draft).toBe(false);
    }
    expect(releasedDoors[3]?.en?.html).toContain('src="/days/03/braille-writer.jpg"');
  });
});
