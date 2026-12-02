// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useNow, useOpenedDoors } from './hooks';

const at = (iso: string) => Date.parse(iso);

describe('the clock', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(at('2026-12-02T10:00:00Z'));
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
    window.history.replaceState(null, '', '/');
  });

  it('shows the real time and ticks every second', () => {
    const { result } = renderHook(() => useNow());
    expect(result.current).toBe(at('2026-12-02T10:00:00Z'));
    act(() => vi.advanceTimersByTime(999));
    expect(result.current).toBe(at('2026-12-02T10:00:00Z'));
    act(() => vi.advanceTimersByTime(1));
    expect(result.current).toBe(at('2026-12-02T10:00:01Z'));
  });

  it('travels in time with ?now= on a developer machine, and keeps ticking from there', () => {
    vi.stubEnv('DEV', true);
    window.history.replaceState(null, '', '/?now=2026-12-24T23:59:58');
    const { result } = renderHook(() => useNow());
    expect(result.current).toBe(at('2026-12-24T21:59:58Z'));
    act(() => vi.advanceTimersByTime(2000));
    expect(result.current).toBe(at('2026-12-24T22:00:00Z'));
  });

  it('ignores ?now= on the published site, and nonsense anywhere', () => {
    vi.stubEnv('DEV', false);
    window.history.replaceState(null, '', '/?now=2026-12-24');
    expect(renderHook(() => useNow()).result.current).toBe(at('2026-12-02T10:00:00Z'));

    vi.stubEnv('DEV', true);
    window.history.replaceState(null, '', '/?now=someday');
    expect(renderHook(() => useNow()).result.current).toBe(at('2026-12-02T10:00:00Z'));
  });

  it('stops ticking when the page no longer needs it', () => {
    const { unmount } = renderHook(() => useNow());
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe('opened doors', () => {
  const KEY = 'xmas-qe-lendar:opened';
  afterEach(() => vi.restoreAllMocks());

  it('are remembered in this browser', () => {
    const first = renderHook(() => useOpenedDoors());
    expect([...first.result.current[0]]).toEqual([]);
    act(() => first.result.current[1](3));
    act(() => first.result.current[1](1));
    expect([...first.result.current[0]]).toEqual([3, 1]);
    expect(JSON.parse(localStorage.getItem(KEY) ?? '')).toEqual([3, 1]);

    const later = renderHook(() => useOpenedDoors());
    expect([...later.result.current[0]].sort()).toEqual([1, 3]);
  });

  it('do not change when a door is opened again', () => {
    const { result } = renderHook(() => useOpenedDoors());
    act(() => result.current[1](2));
    const before = result.current[0];
    const setItem = vi.spyOn(Storage.prototype, 'setItem');
    act(() => result.current[1](2));
    expect(result.current[0]).toBe(before);
    expect(setItem).not.toHaveBeenCalled();
  });

  it('start empty when the stored list is broken', () => {
    localStorage.setItem(KEY, '{oops');
    expect(renderHook(() => useOpenedDoors()).result.current[0].size).toBe(0);
  });

  it('still work for the visit when the browser blocks storage', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    const { result } = renderHook(() => useOpenedDoors());
    expect(result.current[0].size).toBe(0);
    act(() => result.current[1](5));
    expect([...result.current[0]]).toEqual([5]);
  });
});
