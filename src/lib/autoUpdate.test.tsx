// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { page, useAutoUpdate } from './update';

const MINUTE = 60 * 1000;
const builtPage = (script: string) => `<!doctype html><script type="module" crossorigin src="${script}"></script>`;

let served: { ok: boolean; html: string } | Error;
let fetchMock: ReturnType<typeof vi.fn>;
let reload: ReturnType<typeof vi.spyOn>;
let visibility: DocumentVisibilityState;

/** Lets the fetch and the check after it finish. */
const settle = () => act(async () => {
  for (let i = 0; i < 5; i++) await Promise.resolve();
});

function render(waiting: boolean, busy: boolean) {
  return renderHook(({ waiting, busy }) => useAutoUpdate(waiting, busy), { initialProps: { waiting, busy } });
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubEnv('DEV', false);
  window.history.replaceState(null, '', '/xmas-qe-lendar/?lang=fi#x');
  document.head.innerHTML = '<script type="module" src="./assets/index-OLD.js"></script>';
  served = { ok: true, html: builtPage('./assets/index-OLD.js') };
  fetchMock = vi.fn(async () => {
    if (served instanceof Error) throw served;
    const { ok, html } = served;
    return { ok, text: async () => html };
  });
  vi.stubGlobal('fetch', fetchMock);
  reload = vi.spyOn(page, 'reload').mockImplementation(() => {});
  visibility = 'visible';
  vi.spyOn(document, 'visibilityState', 'get').mockImplementation(() => visibility);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  document.head.innerHTML = '';
});

describe('checking for a newer calendar', () => {
  it('asks for the page itself, without query or cache, every 30 minutes when nothing is waiting', async () => {
    render(false, false);
    await settle();
    expect(fetchMock).not.toHaveBeenCalled();
    await act(async () => vi.advanceTimersByTime(30 * MINUTE - 1));
    expect(fetchMock).not.toHaveBeenCalled();
    await act(async () => vi.advanceTimersByTime(1));
    expect(fetchMock).toHaveBeenCalledWith('http://localhost:3000/xmas-qe-lendar/', { cache: 'no-store' });
  });

  it('checks at once and then every 2 minutes while an open door waits for its text', async () => {
    render(true, false);
    await settle();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    await act(async () => vi.advanceTimersByTime(2 * MINUTE - 1));
    expect(fetchMock).toHaveBeenCalledTimes(1);
    await act(async () => vi.advanceTimersByTime(1));
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('switches to frequent checks when a door opens without its text, and back', async () => {
    const { rerender } = render(false, false);
    rerender({ waiting: true, busy: false });
    await settle();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    await act(async () => vi.advanceTimersByTime(2 * MINUTE));
    expect(fetchMock).toHaveBeenCalledTimes(2);
    rerender({ waiting: false, busy: false });
    await act(async () => vi.advanceTimersByTime(2 * MINUTE));
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('checks when the viewer comes back to the tab, but not while it is hidden', async () => {
    render(false, false);
    visibility = 'hidden';
    await act(async () => vi.advanceTimersByTime(30 * MINUTE));
    expect(fetchMock).not.toHaveBeenCalled();
    act(() => document.dispatchEvent(new Event('visibilitychange')));
    expect(fetchMock).not.toHaveBeenCalled();
    visibility = 'visible';
    act(() => document.dispatchEvent(new Event('visibilitychange')));
    await settle();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('does nothing on the dev server, which reloads by itself', async () => {
    vi.stubEnv('DEV', true);
    render(true, false);
    await settle();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('does nothing when the page has no bundled script to compare', async () => {
    document.head.innerHTML = '<script type="module">inline()</script>';
    render(true, false);
    await settle();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('stops checking when the page closes', async () => {
    const { unmount } = render(false, false);
    unmount();
    expect(vi.getTimerCount()).toBe(0);
    act(() => document.dispatchEvent(new Event('visibilitychange')));
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('reloading', () => {
  it('happens when the server has a new script', async () => {
    served = { ok: true, html: builtPage('./assets/index-NEW.js') };
    render(true, false);
    await settle();
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it('does not happen when the script is the same, the server fails, or the network is down', async () => {
    const { rerender } = render(true, false);
    await settle();
    served = { ok: false, html: builtPage('./assets/index-NEW.js') };
    await act(async () => vi.advanceTimersByTime(2 * MINUTE));
    await settle();
    served = { ok: true, html: '<p>maintenance</p>' };
    await act(async () => vi.advanceTimersByTime(2 * MINUTE));
    await settle();
    served = new Error('offline');
    await act(async () => vi.advanceTimersByTime(2 * MINUTE));
    await settle();
    expect(fetchMock).toHaveBeenCalledTimes(4);
    expect(reload).not.toHaveBeenCalled();
    rerender({ waiting: true, busy: false });
    expect(reload).not.toHaveBeenCalled();
  });

  it('waits while a door is open, then happens once it closes', async () => {
    served = { ok: true, html: builtPage('./assets/index-NEW.js') };
    const { rerender } = render(true, true);
    await settle();
    expect(reload).not.toHaveBeenCalled();
    rerender({ waiting: true, busy: true });
    expect(reload).not.toHaveBeenCalled();
    rerender({ waiting: true, busy: false });
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it('stops checking once an update is ready', async () => {
    served = { ok: true, html: builtPage('./assets/index-NEW.js') };
    render(true, true);
    await settle();
    await act(async () => vi.advanceTimersByTime(10 * MINUTE));
    await settle();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('is not triggered by an answer that arrives after the page has closed', async () => {
    let answer: (value: unknown) => void = () => {};
    fetchMock.mockImplementationOnce(() => new Promise((resolve) => (answer = resolve)));
    const { unmount } = render(true, false);
    unmount();
    answer({ ok: true, text: async () => builtPage('./assets/index-NEW.js') });
    await settle();
    expect(reload).not.toHaveBeenCalled();
  });
});
