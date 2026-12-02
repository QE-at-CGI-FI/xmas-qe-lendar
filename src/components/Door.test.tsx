// @vitest-environment jsdom
import { act, fireEvent, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderIn } from '../test/render';
import { Door } from './Door';

const base = { door: 3, unlocked: true, hasContent: true, isToday: false, isOpened: false, justUnlocked: false };

describe('a locked door', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('says when it opens, in its name and its tooltip, and shows a lock', () => {
    const { container } = renderIn('en', <Door {...base} unlocked={false} isToday onOpen={() => {}} />);
    const door = screen.getByRole('button', { name: 'Door 3, opens 3 December at midnight Finnish time' });
    expect(door.getAttribute('aria-disabled')).toBe('true');
    expect(door.title).toBe('Opens 3 December at 00:00 Finnish time');
    expect(door.className).toBe('door door--locked door--today');
    expect(container.querySelector('.door__icon')?.textContent).toBe('🔒');
    expect(container.querySelector('.door__badge')).toBeNull(); // "Today" only once it is open
    expect(container.querySelector('.bow')).toBeNull();
  });

  it('wiggles for half a second when clicked, and counts the click for the easter egg', () => {
    const onOpen = vi.fn();
    const onLockedClick = vi.fn();
    renderIn('en', <Door {...base} unlocked={false} onOpen={onOpen} onLockedClick={onLockedClick} />);
    const door = screen.getByRole('button');
    fireEvent.click(door);
    expect(door.classList.contains('door--wiggle')).toBe(true);
    expect(onLockedClick).toHaveBeenCalledTimes(1);
    expect(onOpen).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(499));
    expect(door.classList.contains('door--wiggle')).toBe(true);
    act(() => vi.advanceTimersByTime(1));
    expect(door.classList.contains('door--wiggle')).toBe(false);
  });

  it('can be clicked without an easter egg listening', () => {
    renderIn('en', <Door {...base} unlocked={false} onOpen={() => {}} />);
    expect(() => fireEvent.click(screen.getByRole('button'))).not.toThrow();
  });
});

describe('an open door', () => {
  it("is named by its number, today's mark and date, and opens on click", () => {
    const onOpen = vi.fn();
    const { container } = renderIn('en', <Door {...base} isToday onOpen={onOpen} />);
    const door = screen.getByRole('button', { name: 'Door 3, Today, 3 December' });
    expect(door.getAttribute('aria-disabled')).toBe('false');
    expect(door.hasAttribute('title')).toBe(false);
    expect(door.className).toBe('door door--ready door--today');
    expect(door.textContent).toBe('3 Today'); // the visible text is part of the name
    expect(container.querySelector('.bow')).not.toBeNull();
    expect(container.querySelector('.door__icon')).toBeNull();
    fireEvent.click(door);
    expect(onOpen).toHaveBeenCalledTimes(1);
    expect(door.classList.contains('door--wiggle')).toBe(false);
  });

  it('tells when it has been opened before, or is still waiting for its text', () => {
    const { container } = renderIn('en', <Door {...base} isOpened hasContent={false} justUnlocked onOpen={() => {}} />);
    const door = screen.getByRole('button', { name: 'Door 3, 3 December, opened, coming soon' });
    expect(door.className).toBe('door door--opened door--just-unlocked');
    expect(container.querySelector('.bow')).toBeNull(); // the gift is unwrapped
  });

  it('speaks the viewer’s language', () => {
    renderIn('fi', <Door {...base} isToday onOpen={() => {}} />);
    expect(screen.getByRole('button', { name: 'Luukku 3, Tänään, 3. joulukuuta' })).toBeTruthy();
  });
});

describe('the new year door', () => {
  const ny = { ...base, door: 25 };

  it('is named by its visible text while it waits', () => {
    const { container } = renderIn('en', <Door {...ny} unlocked={false} onOpen={() => {}} />);
    const door = screen.getByRole('button');
    expect(door.hasAttribute('aria-label')).toBe(false);
    expect(door.className).toBe('door door--locked door--new-year');
    expect(container.querySelector('.door__kicker')?.textContent).toBe('1 January 2027');
    expect(container.querySelector('.door__number')?.textContent).toBe('bar-b-QE');
    expect(container.querySelector('.door__hint')?.textContent).toBe('The final door, after the wait');
    expect(container.querySelector('.sr-only')).toBeNull();
    expect(door.title).toBe('Opens 1 January 2027 at 00:00 Finnish time');
  });

  it('invites you in once open, with its state as hidden text', () => {
    const { container } = renderIn('en', <Door {...ny} isOpened hasContent={false} onOpen={() => {}} />);
    expect(container.querySelector('.door__hint')?.textContent).toBe('Happy New Year! Open me');
    expect(container.querySelector('.sr-only')?.textContent).toBe(', opened, coming soon');
    expect(container.querySelector('.bow')).toBeNull();
  });
});
