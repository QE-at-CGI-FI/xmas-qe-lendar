// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { I18nContext, MESSAGES } from '../lib/i18n';
import type { DoorContent } from '../lib/content';
import { renderIn } from '../test/render';
import { DoorDialog } from './DoorDialog';

const content = (over: Partial<DoorContent> = {}): DoorContent => ({
  door: 3,
  lang: 'en',
  title: "Santa's biggest blind spot",
  draft: false,
  html: '<p class="body">Hello</p>',
  ...over,
});
const dialogOf = (container: HTMLElement) => container.querySelector('dialog') as HTMLDialogElement;

describe('the door dialog', () => {
  it('stays closed and empty while no door is open', () => {
    const { container } = renderIn('en', <DoorDialog door={null} onClose={() => {}} />);
    expect(dialogOf(container).open).toBe(false);
    expect(dialogOf(container).textContent).toBe('');
  });

  it("shows the door's title and story, with its number and date", () => {
    const { container } = renderIn('en', <DoorDialog door={3} content={content()} onClose={() => {}} />);
    const dialog = dialogOf(container);
    expect(dialog.open).toBe(true);
    expect(dialog.getAttribute('aria-labelledby')).toBe('dialog-title');
    expect(container.querySelector('.dialog__meta')?.textContent).toBe('Door 3 · 3 December');
    expect(screen.getByRole('heading', { level: 2 }).id).toBe('dialog-title');
    expect(screen.getByRole('heading', { level: 2 }).textContent).toBe("Santa's biggest blind spot");
    expect(container.querySelector('.prose .body')?.textContent).toBe('Hello');
    expect(container.querySelector('[lang="en"] h2')).not.toBeNull();
    expect(container.querySelector('.dialog__notice')).toBeNull();
    expect(container.querySelector('.chip--draft')).toBeNull();
    expect(container.querySelector('.dialog__footer')?.textContent).toBe('Fully automated, deeply human');
  });

  it('says so when the story is only in another language, and marks that language', () => {
    const { container } = renderIn('sv', <DoorDialog door={3} content={content({ lang: 'fi' })} onClose={() => {}} />);
    expect(container.querySelector('.dialog__notice')?.textContent).toBe('Den här luckan finns bara på finska.');
    expect(container.querySelector('h2')?.parentElement?.getAttribute('lang')).toBe('fi');
  });

  it('marks drafts in the local preview', () => {
    const { container } = renderIn('en', <DoorDialog door={3} content={content({ draft: true })} onClose={() => {}} />);
    expect(container.querySelector('.chip--draft')?.textContent).toBe('Draft');
  });

  it('tells that the elves are still wrapping a door without its text', () => {
    const { container } = renderIn('en', <DoorDialog door={25} onClose={() => {}} />);
    expect(container.querySelector('.dialog__meta')?.textContent).toBe('New year door · 1 January 2027');
    expect(screen.getByRole('heading', { level: 2 }).textContent).toBe('The elves are still wrapping this one');
    expect(container.querySelector('p.prose')?.textContent).toBe(
      "This door is open, but its content isn't here yet. Check back in a little while! 🎁",
    );
  });

  it('closes from its close button and from the backdrop, not from clicks inside', () => {
    const onClose = vi.fn();
    const { container } = renderIn('en', <DoorDialog door={3} content={content()} onClose={onClose} />);
    fireEvent.click(container.querySelector('.dialog__card') as Element);
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(onClose).toHaveBeenCalledTimes(1);
    fireEvent.click(dialogOf(container));
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('opens and closes with the door, and reports closing by Escape', () => {
    const onClose = vi.fn();
    const ui = (door: number | null) => (
      <I18nContext.Provider value={{ lang: 'en', t: MESSAGES.en, setLang: () => {} }}>
        <DoorDialog door={door} content={door ? content() : undefined} onClose={onClose} />
      </I18nContext.Provider>
    );
    const { container, rerender } = render(ui(null));
    const dialog = dialogOf(container);
    rerender(ui(3));
    expect(dialog.open).toBe(true);
    rerender(ui(3));
    expect(dialog.open).toBe(true);
    rerender(ui(null));
    expect(dialog.open).toBe(false);
    expect(dialogOf(container)).toBe(dialog);
    onClose.mockClear();
    rerender(ui(3));
    fireEvent(dialog, new Event('close'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
