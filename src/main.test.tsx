// @vitest-environment jsdom
import { act } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('./App', async () => {
  const { createElement } = await import('react');
  return { default: () => createElement('p', { id: 'app' }, 'calendar') };
});

describe('starting the page', () => {
  it('renders the calendar into #root', async () => {
    document.body.innerHTML = '<div id="root"></div>';
    await act(async () => {
      await import('./main');
    });
    expect(document.querySelector('#root #app')?.textContent).toBe('calendar');
  });
});
