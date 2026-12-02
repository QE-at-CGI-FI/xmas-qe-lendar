// @vitest-environment jsdom
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ContentMap } from './lib/content';

// Fixed doors, so the tests don't change as real doors are released.
vi.mock('./lib/content', async (original) => {
  const real = await original<typeof import('./lib/content')>();
  const releasedDoors: ContentMap = {
    1: {
      en: real.parseDoor(1, 'en', '---\ntitle: The goat\n---\nA test with a track record.', '/days/01/'),
      fi: real.parseDoor(1, 'fi', '---\ntitle: Pukki\n---\nTesti.', '/days/01/'),
    },
    2: { en: real.parseDoor(2, 'en', '---\ntitle: Time travel\n---\nTick.', '/days/02/') },
  };
  return { ...real, releasedDoors };
});
vi.mock('./lib/drafts', async () => {
  const { parseDoor } = await import('./lib/content');
  return { draftDoors: { 3: { en: parseDoor(3, 'en', '---\ntitle: Draft three\ndraft: true\n---\nSoon.', '/upcoming/03/') } } };
});
const autoUpdate = vi.hoisted(() => vi.fn());
vi.mock('./lib/update', () => ({ useAutoUpdate: autoUpdate }));
const music = vi.hoisted(() => ({ onEnd: null as null | (() => void) }));
vi.mock('./lib/easterEgg', async (original) => ({
  ...(await original<typeof import('./lib/easterEgg')>()),
  playJingleBells: (onEnd: () => void) => {
    music.onEnd = onEnd;
    return () => onEnd();
  },
}));

const { default: App } = await import('./App');

const at = (iso: string) => Date.parse(iso);
const door = (name: RegExp | string) => screen.getByRole('button', { name });
const openDialog = () => document.querySelector('dialog[open]') as HTMLDialogElement | null;
const lastAutoUpdate = () => autoUpdate.mock.calls.at(-1) as [boolean, boolean];

function start(iso: string, search = '?lang=en') {
  vi.setSystemTime(at(iso));
  window.history.replaceState(null, '', `/${search}`);
  return render(<App />);
}

beforeEach(() => {
  vi.useFakeTimers();
  autoUpdate.mockClear();
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe('the calendar page', () => {
  it('shows 24 advent doors in a shuffled order and the new year door, with a countdown', () => {
    start('2026-12-02T12:00:00Z');
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Xmas QE-lendar 2026');
    const advent = within(screen.getByRole('region', { name: 'Advent doors, 1 to 24 December' })).getAllByRole('button');
    expect(advent.map((b) => b.querySelector('.door__number')?.textContent).slice(0, 4)).toEqual(['7', '15', '1', '20']);
    expect(advent).toHaveLength(24);
    const finale = screen.getByRole('region', { name: 'New year door, 1 January' });
    expect(within(finale).getByText('bar-b-QE')).toBeTruthy();
    expect(door('Door 2, Today, 2 December')).toBeTruthy();
    expect(door('Door 1, 1 December')).toBeTruthy();
    expect(door('Door 3, opens 3 December at midnight Finnish time')).toBeTruthy();
    expect(document.querySelector('.countdown')?.textContent).toBe('Door 3 opens in 10:00:00');
    expect(document.querySelector('.footer')?.textContent).toBe(
      'Made with care by CGI Quality Engineering Finland · Fully automated, deeply human',
    );
    expect(screen.getByRole('img', { name: 'CGI' })).toBeTruthy();
    expect(document.querySelector('.draft-banner')).toBeNull();
  });

  it('opens a door, and remembers it was opened', () => {
    start('2026-12-02T12:00:00Z');
    fireEvent.click(door('Door 1, 1 December'));
    expect(within(openDialog() as HTMLElement).getByRole('heading', { level: 2 }).textContent).toBe('The goat');
    expect(JSON.parse(localStorage.getItem('xmas-qe-lendar:opened') ?? '')).toEqual([1]);
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(openDialog()).toBeNull();
    expect(door('Door 1, 1 December, opened')).toBeTruthy();
  });

  it('shows a door in the viewer’s language when it has one, otherwise says so', () => {
    start('2026-12-02T12:00:00Z', '?lang=fi');
    fireEvent.click(door('Luukku 1, 1. joulukuuta'));
    expect(within(openDialog() as HTMLElement).getByRole('heading', { level: 2 }).textContent).toBe('Pukki');
    fireEvent.click(screen.getByRole('button', { name: 'Sulje' }));
    fireEvent.click(door('Luukku 2, Tänään, 2. joulukuuta'));
    expect(openDialog()?.querySelector('.dialog__notice')?.textContent).toBe('Tämä luukku on saatavilla vain englanniksi.');
  });

  it('tells the elves are still wrapping an open door without its text, and does not mark it opened', () => {
    start('2026-12-05T12:00:00Z');
    fireEvent.click(door('Door 4, 4 December, coming soon'));
    expect(within(openDialog() as HTMLElement).getByRole('heading', { level: 2 }).textContent).toBe(
      'The elves are still wrapping this one',
    );
    expect(localStorage.getItem('xmas-qe-lendar:opened')).toBeNull();
  });

  it('switches language from the header', () => {
    start('2026-12-02T12:00:00Z');
    fireEvent.click(screen.getByRole('button', { name: 'SV Svenska' }));
    expect(door('Lucka 2, I dag, 2 december')).toBeTruthy();
  });
});

describe('at midnight', () => {
  it('celebrates the door that just unlocked for six seconds', () => {
    start('2026-12-02T21:59:58Z');
    const three = () => document.querySelectorAll('.door')[16] as HTMLElement; // door 3 is 17th on the board
    expect(three().querySelector('.door__number')?.textContent).toBe('3');
    expect(three().className).not.toContain('door--just-unlocked');
    act(() => vi.advanceTimersByTime(2000));
    expect(three().className).toContain('door--just-unlocked');
    expect(three().className).toContain('door--today');
    act(() => vi.advanceTimersByTime(5999));
    expect(three().className).toContain('door--just-unlocked');
    act(() => vi.advanceTimersByTime(1));
    expect(three().className).not.toContain('door--just-unlocked');
    expect(document.querySelectorAll('.door--just-unlocked')).toHaveLength(0);
  });
});

describe('waking up after a while', () => {
  it('celebrates every door that opened while the computer slept', () => {
    start('2026-12-02T21:59:59Z');
    vi.setSystemTime(at('2026-12-04T22:00:00Z'));
    act(() => vi.advanceTimersByTime(1000));
    const celebrated = [...document.querySelectorAll('.door--just-unlocked .door__number')].map((n) => n.textContent).sort();
    expect(celebrated).toEqual(['3', '4', '5']);
  });

  it('leaves no timers behind when the page closes mid-celebration', () => {
    const { unmount } = start('2026-12-02T21:59:59Z');
    act(() => vi.advanceTimersByTime(1000));
    expect(document.querySelectorAll('.door--just-unlocked')).toHaveLength(1);
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe('picking up newly published doors', () => {
  it('checks often while an open door has no text yet, and holds the reload while a door is open', () => {
    start('2026-12-02T12:00:00Z');
    expect(lastAutoUpdate()).toEqual([false, false]);
    fireEvent.click(door('Door 1, 1 December'));
    expect(lastAutoUpdate()).toEqual([false, true]);
  });

  it('waits for a door that is open on the clock but not yet published', () => {
    start('2026-12-03T12:00:00Z');
    expect(lastAutoUpdate()).toEqual([true, false]);
  });

  it('is busy while the contributors list or the music is on', () => {
    start('2026-12-02T12:00:00Z');
    fireEvent.click(screen.getByRole('button', { name: /Who we are/ }));
    expect(lastAutoUpdate()).toEqual([false, true]);
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(lastAutoUpdate()).toEqual([false, false]);
    const locked = door('Door 3, opens 3 December at midnight Finnish time');
    for (let i = 0; i < 7; i++) fireEvent.click(locked);
    expect(screen.getByRole('status').textContent).toContain('Jingle Bells, for persistent testers');
    expect(lastAutoUpdate()).toEqual([false, true]);
    fireEvent.click(screen.getByRole('button', { name: 'Stop' }));
    expect(screen.queryByRole('status')).toBeNull();
  });
});

describe('who we are', () => {
  it('opens the builders in a fresh order every time', () => {
    start('2026-12-02T12:00:00Z');
    const random = vi.spyOn(Math, 'random');
    fireEvent.click(screen.getByRole('button', { name: /Who we are/ }));
    expect(within(openDialog() as HTMLElement).getByRole('heading', { level: 2 }).textContent).toBe('Calendar builders 2026');
    const shuffles = random.mock.calls.length;
    expect(shuffles).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(openDialog()).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /Who we are/ }));
    expect(random.mock.calls.length).toBe(shuffles * 2);
  });
});

describe('local draft preview', () => {
  it('shows a banner with ?drafts on a developer machine, and stops waiting for published doors', async () => {
    vi.stubEnv('DEV', true);
    start('2026-12-03T12:00:00Z', '?lang=en&drafts');
    await act(async () => {
      await vi.dynamicImportSettled();
    });
    expect(screen.getByRole('status').textContent).toBe('Local preview: showing unreleased drafts from upcoming/');
    expect(lastAutoUpdate()).toEqual([false, false]);
    fireEvent.click(door('Door 3, Today, 3 December'));
    expect(within(openDialog() as HTMLElement).getByRole('heading', { level: 2 }).textContent).toBe('Draft three');
    expect(openDialog()?.querySelector('.chip--draft')?.textContent).toBe('Draft');
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    fireEvent.click(door('Door 1, 1 December'));
    expect(within(openDialog() as HTMLElement).getByRole('heading', { level: 2 }).textContent).toBe('The goat');
  });

  it('never shows drafts on the published site', async () => {
    vi.stubEnv('DEV', false);
    start('2026-12-03T12:00:00Z', '?lang=en&drafts');
    await act(async () => {
      await vi.dynamicImportSettled();
    });
    expect(document.querySelector('.draft-banner')).toBeNull();
  });
});
