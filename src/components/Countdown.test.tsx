// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { renderIn } from '../test/render';
import { Countdown } from './Countdown';

const at = (iso: string) => Date.parse(iso);

describe('the countdown', () => {
  // A non-breaking space keeps "2 d" together on narrow screens.
  it('counts days, hours, minutes and seconds to the first door', () => {
    const { container } = renderIn('en', <Countdown now={at('2026-11-28T20:58:57Z')} />);
    expect(container.textContent).toBe('The first door opens in 2\u00a0d 01:01:03');
    expect(container.querySelector('.countdown__time')?.textContent).toBe('2\u00a0d 01:01:03');
    expect(container.querySelector('.countdown')?.getAttribute('aria-live')).toBe('off');
  });

  it('shows just the clock on the last day, rounding down to whole seconds', () => {
    const { container } = renderIn('en', <Countdown now={at('2026-12-03T08:59:59.400Z')} />);
    expect(container.textContent).toBe('Door 4 opens in 13:00:00');
  });

  it('shows a whole day as a day', () => {
    const { container } = renderIn('en', <Countdown now={at('2026-12-02T22:00:00Z')} />);
    expect(container.textContent).toBe('Door 4 opens in 1\u00a0d 00:00:00');
  });

  it('counts down to the bar-b-QE door after Christmas', () => {
    const { container } = renderIn('en', <Countdown now={at('2026-12-31T21:59:59Z')} />);
    expect(container.textContent).toBe('The bar-b-QE door opens in 00:00:01');
  });

  it('wraps the time into the sentence the way the language does', () => {
    const { container } = renderIn('fi', <Countdown now={at('2026-12-03T21:00:00Z')} />);
    expect(container.textContent).toBe('Luukku 4 aukeaa 01:00:00 kuluttua');
  });

  it('thanks everyone once every door is open', () => {
    const { container } = renderIn('en', <Countdown now={at('2027-01-01T00:00:00Z')} />);
    expect(container.textContent).toBe('All doors are open. Thank you for counting down with us, and happy new year!');
    expect(container.querySelector('.countdown__time')).toBeNull();
    expect(container.querySelector('.countdown')?.hasAttribute('aria-live')).toBe(false);
  });
});
