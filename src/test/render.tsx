import { render } from '@testing-library/react';
import type { ReactElement } from 'react';
import { vi } from 'vitest';
import { I18nContext, MESSAGES, type Lang } from '../lib/i18n';

/** Renders UI in a given language. `setLang` is a spy, so tests can see language changes. */
export function renderIn(lang: Lang, ui: ReactElement) {
  const setLang = vi.fn();
  const view = render(<I18nContext.Provider value={{ lang, t: MESSAGES[lang], setLang }}>{ui}</I18nContext.Provider>);
  return { ...view, setLang };
}
