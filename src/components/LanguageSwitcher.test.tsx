// @vitest-environment jsdom
import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderIn } from '../test/render';
import { LanguageSwitcher } from './LanguageSwitcher';

describe('the language switcher', () => {
  it('offers our four languages by their codes, named in their own language', () => {
    renderIn('en', <LanguageSwitcher />);
    expect(screen.getByRole('group', { name: 'Language' })).toBeTruthy();
    const buttons = screen.getAllByRole('button');
    expect(buttons.map((b) => b.textContent)).toEqual(['FI', 'EN', 'SV', 'FR']);
    expect(buttons.map((b) => b.getAttribute('aria-label'))).toEqual(['FI Suomi', 'EN English', 'SV Svenska', 'FR Français']);
    expect(buttons.map((b) => b.title)).toEqual(['Suomi', 'English', 'Svenska', 'Français']);
    expect(buttons.map((b) => b.lang)).toEqual(['fi', 'en', 'sv', 'fr']);
    expect(buttons.map((b) => b.getAttribute('aria-pressed'))).toEqual(['false', 'true', 'false', 'false']);
  });

  it('switches language on click', () => {
    const { setLang } = renderIn('en', <LanguageSwitcher />);
    fireEvent.click(screen.getByRole('button', { name: 'SV Svenska' }));
    expect(setLang).toHaveBeenCalledWith('sv');
  });

  it('shows the hidden Savo button only while Savo is in use', () => {
    renderIn('savo', <LanguageSwitcher />);
    const buttons = screen.getAllByRole('button');
    expect(buttons.map((b) => b.textContent)).toEqual(['FI', 'EN', 'SV', 'FR', 'SAVO']);
    expect(buttons[4].getAttribute('aria-pressed')).toBe('true');
    expect(buttons[4].lang).toBe('fi-x-savo');
  });
});
