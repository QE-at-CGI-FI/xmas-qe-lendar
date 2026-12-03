// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { marked } from 'marked';
import { parseFrontmatter } from '../lib/content';

const files = import.meta.glob('./days/*.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

function render(raw: string): HTMLElement {
  const div = document.createElement('div');
  div.innerHTML = marked.parse(parseFrontmatter(raw).body, { async: false });
  return div;
}

const symbols = /[🔥✅💥❓]/u;

describe('emoji used as data in door tables', () => {
  for (const [file, raw] of Object.entries(files)) {
    const doc = render(raw);
    const cells = [...doc.querySelectorAll('td')].filter((td) => symbols.test(td.textContent ?? ''));
    if (cells.length === 0) continue;

    it(`${file}: every emoji result cell hides the emoji and says the results in words`, () => {
      for (const td of cells) {
        const hidden = td.querySelector('[aria-hidden="true"]');
        const words = td.querySelector('.sr-only');
        expect(hidden?.textContent).toMatch(symbols);
        expect(words?.textContent).not.toMatch(symbols);
        // One year in words for each emoji, in the same order as the emoji
        const marks = [...(hidden?.textContent ?? '')].filter((c) => symbols.test(c));
        const years = (words?.textContent ?? '').match(/\b(19|20)\d\d\b/g) ?? [];
        expect(years).toHaveLength(marks.length);
        expect([...years].sort()).toEqual(years);
      }
    });

    it(`${file}: the table has a caption and row headers`, () => {
      const table = cells[0].closest('table')!;
      expect(table.querySelector('caption')?.textContent).toMatch(/1966–2025/);
      expect(table.querySelectorAll('tbody th[scope="row"]')).toHaveLength(cells.length);
    });

    it(`${file}: the legend hides its emoji and keeps its words`, () => {
      const legend = [...doc.querySelectorAll('p')].find((p) => p.textContent?.startsWith('🔥'))!;
      for (const node of legend.childNodes) {
        if (node.nodeType === Node.TEXT_NODE) expect(node.textContent).not.toMatch(symbols);
      }
      expect(legend.querySelectorAll('[aria-hidden="true"]')).toHaveLength(4);
    });
  }

  it('finds the door 1 table in every language', () => {
    const withTable = Object.entries(files).filter(([, raw]) => render(raw).querySelector('td .sr-only'));
    expect(withTable.map(([f]) => f).sort()).toEqual(
      ['01.fi.md', '01.fr.md', '01.md', '01.savo.md', '01.sv.md'].map((f) => `./days/${f}`),
    );
  });
});
