// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CONTRIBUTORS } from '../data/contributors';
import { I18nContext, MESSAGES } from '../lib/i18n';
import { renderIn } from '../test/render';
import { ContributorsDialog } from './ContributorsDialog';

afterEach(() => vi.restoreAllMocks());

describe('who we are', () => {
  it('stays closed and empty until asked for', () => {
    const { container } = renderIn('en', <ContributorsDialog open={false} onClose={() => {}} />);
    const dialog = container.querySelector('dialog') as HTMLDialogElement;
    expect(dialog.open).toBe(false);
    expect(dialog.textContent).toBe('');
  });

  it('lists every builder with their title, in a shuffled order', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const { container } = renderIn('fi', <ContributorsDialog open onClose={() => {}} />);
    expect((container.querySelector('dialog') as HTMLDialogElement).open).toBe(true);
    expect(screen.getByRole('heading', { level: 2 }).textContent).toBe(`${MESSAGES.fi.buildersTitle} 2026`);
    const names = [...container.querySelectorAll('.contributor__name')].map((n) => n.textContent);
    // With random() always 0 the shuffle moves the first person to the end.
    expect(names).toEqual([...CONTRIBUTORS.slice(1), CONTRIBUTORS[0]].map((c) => c.name));
    const first = container.querySelector('.contributor') as Element;
    expect(first.querySelector('.contributor__title')?.textContent).toBe(CONTRIBUTORS[1].title);
    expect(first.querySelector('.contributor__title')?.getAttribute('lang')).toBe('en');
    expect(container.querySelector('.dialog__footer')?.textContent).toBe(MESSAGES.fi.slogan);
  });

  it('closes from its button and the backdrop, and when the parent says so', () => {
    const onClose = vi.fn();
    const ui = (open: boolean) => (
      <I18nContext.Provider value={{ lang: 'en', t: MESSAGES.en, setLang: () => {} }}>
        <ContributorsDialog open={open} onClose={onClose} />
      </I18nContext.Provider>
    );
    const { container, rerender } = render(ui(true));
    const dialog = container.querySelector('dialog') as HTMLDialogElement;
    fireEvent.click(container.querySelector('.contributors') as Element);
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    fireEvent.click(dialog);
    expect(onClose).toHaveBeenCalledTimes(2);
    rerender(ui(true));
    expect(dialog.open).toBe(true);
    rerender(ui(false));
    expect(dialog.open).toBe(false);
    rerender(ui(false));
    expect(dialog.open).toBe(false);
  });
});
