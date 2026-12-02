// @vitest-environment jsdom
import { act, fireEvent, renderHook, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderIn } from '../test/render';

const play = vi.hoisted(() => ({ stop: vi.fn(), onEnd: null as null | (() => void), calls: 0 }));
vi.mock('../lib/easterEgg', async (original) => ({
  ...(await original<typeof import('../lib/easterEgg')>()),
  playJingleBells: (onEnd: () => void) => {
    play.calls++;
    play.onEnd = onEnd;
    return play.stop;
  },
}));

const { JingleEgg, useJingleEgg } = await import('./JingleEgg');
const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];

beforeEach(() => {
  play.calls = 0;
  play.onEnd = null;
  play.stop.mockReset();
  play.stop.mockImplementation(() => play.onEnd?.());
});
afterEach(() => vi.restoreAllMocks());

describe('starting the easter egg', () => {
  it('starts with the Konami code anywhere on the page, and ends with the tune', () => {
    const { result } = renderHook(() => useJingleEgg());
    expect(result.current.playing).toBe(false);
    act(() => KONAMI.slice(0, -1).forEach((key) => window.dispatchEvent(new KeyboardEvent('keydown', { key }))));
    expect(result.current.playing).toBe(false);
    act(() => void window.dispatchEvent(new KeyboardEvent('keydown', { key: 'a' })));
    expect(result.current.playing).toBe(true);
    expect(play.calls).toBe(1);
    act(() => play.onEnd?.());
    expect(result.current.playing).toBe(false);
  });

  it('starts on the seventh quick click on the same locked door', () => {
    vi.spyOn(Date, 'now').mockReturnValue(1000);
    const { result } = renderHook(() => useJingleEgg());
    act(() => Array.from({ length: 6 }, () => result.current.onLockedClick(4)));
    expect(result.current.playing).toBe(false);
    act(() => result.current.onLockedClick(4));
    expect(result.current.playing).toBe(true);
  });

  it('plays one tune at a time, and can be stopped', () => {
    const { result } = renderHook(() => useJingleEgg());
    const konami = () => act(() => KONAMI.forEach((key) => window.dispatchEvent(new KeyboardEvent('keydown', { key }))));
    konami();
    konami();
    expect(play.calls).toBe(1);
    act(() => result.current.stop());
    expect(play.stop).toHaveBeenCalledTimes(1);
    expect(result.current.playing).toBe(false);
    act(() => result.current.stop()); // nothing playing: nothing to stop
    expect(play.stop).toHaveBeenCalledTimes(1);
    konami();
    expect(play.calls).toBe(2);
  });

  it('stops the music and stops listening when the page goes away', () => {
    const { unmount } = renderHook(() => useJingleEgg());
    act(() => KONAMI.forEach((key) => window.dispatchEvent(new KeyboardEvent('keydown', { key }))));
    unmount();
    expect(play.stop).toHaveBeenCalledTimes(1);
    KONAMI.forEach((key) => window.dispatchEvent(new KeyboardEvent('keydown', { key })));
    expect(play.calls).toBe(1);
  });
});

describe('the snow and the notice', () => {
  it('are not there while nothing plays', () => {
    const { container } = renderIn('en', <JingleEgg playing={false} onStop={() => {}} />);
    expect(container.innerHTML).toBe('');
  });

  it('show 60 falling snowflakes and a notice with a stop button', () => {
    const onStop = vi.fn();
    const { container } = renderIn('en', <JingleEgg playing onStop={onStop} />);
    expect(container.querySelector('.snow')?.getAttribute('aria-hidden')).toBe('true');
    expect(container.querySelectorAll('.snow__flake')).toHaveLength(60);
    expect(screen.getByRole('status').textContent).toBe('🎵 Jingle Bells, for persistent testersStop');
    fireEvent.click(screen.getByRole('button', { name: 'Stop' }));
    expect(onStop).toHaveBeenCalledTimes(1);
  });

  it('give each flake its own place, size, speed and drift', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const low = renderIn('en', <JingleEgg playing onStop={() => {}} />).container.querySelector('.snow__flake') as HTMLElement;
    expect(low.style.left).toBe('0%');
    expect(low.style.fontSize).toBe('0.6rem');
    expect(low.style.opacity).toBe('0.5');
    expect(low.style.animationDuration).toBe('6s');
    expect(low.style.getPropertyValue('--drift')).toBe('-40px');

    vi.spyOn(Math, 'random').mockReturnValue(0.5);
    const mid = renderIn('en', <JingleEgg playing onStop={() => {}} />).container.querySelector('.snow__flake') as HTMLElement;
    expect(mid.style.left).toBe('50%');
    expect(mid.style.fontSize).toBe('1.15rem');
    expect(mid.style.opacity).toBe('0.75');
    expect(mid.style.animationDuration).toBe('9.5s');
    expect(mid.style.animationDelay).toBe('-5s');
    expect(mid.style.getPropertyValue('--drift')).toBe('0px');
  });
});
