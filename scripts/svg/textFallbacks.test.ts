import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { countTextFallbacks, stripTextFallbacks } from './textFallbacks.mjs';

const label = (text: string) =>
  `<switch><foreignObject requiredFeatures="http://www.w3.org/TR/SVG11/feature#Extensibility"><div xmlns="http://www.w3.org/1999/xhtml">${text}</div></foreignObject>` +
  `<image x="1" y="2" width="3" height="4" xlink:href="data:image/png;base64,iVBORw0KGgo="/></switch>`;

describe('draw.io PNG text fallbacks', () => {
  it('removes the PNG after each text label and keeps the text', () => {
    const svg = `<svg>${label('Our pre-commit hook')}${label('Stage 2')}</svg>`;
    expect(countTextFallbacks(svg)).toBe(2);
    const stripped = stripTextFallbacks(svg);
    expect(countTextFallbacks(stripped)).toBe(0);
    expect(stripped).not.toContain('data:image/png');
    expect(stripped).toContain('Our pre-commit hook</div></foreignObject></switch>');
  });

  it('keeps pictures that are not text fallbacks', () => {
    const photo = '<image width="9" height="9" xlink:href="data:image/png;base64,AAAA"/>';
    expect(stripTextFallbacks(`<svg>${photo}</svg>`)).toBe(`<svg>${photo}</svg>`);
  });

  it('leaves no fallbacks in released door pictures', () => {
    const days = 'public/days';
    for (const door of readdirSync(days).filter((d) => /^\d+$/.test(d))) {
      for (const file of readdirSync(`${days}/${door}`).filter((f) => f.endsWith('.svg'))) {
        expect(countTextFallbacks(readFileSync(`${days}/${door}/${file}`, 'utf8')), `${door}/${file}`).toBe(0);
      }
    }
  });
});
