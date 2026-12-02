// @vitest-environment jsdom
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Bow, GoldDefs } from './Bow';

describe('the gift bow', () => {
  it('is decoration only, hidden from screen readers and keyboard', () => {
    const { container } = render(<Bow />);
    const svg = container.querySelector('svg.bow') as SVGElement;
    expect(svg.getAttribute('aria-hidden')).toBe('true');
    expect(svg.getAttribute('focusable')).toBe('false');
    expect(container.querySelectorAll('.bow__sparkle')).toHaveLength(3);
  });

  it('is painted with gold gradients defined once for the page', () => {
    const bow = render(<Bow />).container;
    const defs = render(<GoldDefs />).container;
    const used = new Set([...bow.innerHTML.matchAll(/url\(#([\w-]+)\)/g)].map((m) => m[1]));
    const defined = new Set([...defs.querySelectorAll('[id]')].map((e) => e.id));
    expect([...used].sort()).toEqual(['gold-knot', 'gold-loop', 'gold-ribbon']);
    expect([...defined].sort()).toEqual([...used].sort());
    const svg = defs.querySelector('svg') as SVGElement;
    expect(svg.getAttribute('aria-hidden')).toBe('true');
    expect(svg.getAttribute('width')).toBe('0');
    expect(svg.style.position).toBe('absolute');
  });
});
