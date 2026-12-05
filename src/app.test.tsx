// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import App from './app';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

it('opens a single blank portrait diary by default and switches to two landscape orders', () => {
  window.history.replaceState(null, '', '#/');
  vi.useFakeTimers();
  render(<App />);
  const sheets = () => [...document.querySelectorAll('[data-document-paper] section')];
  expect(sheets()).toHaveLength(1);
  expect(sheets()[0].parentElement?.dataset.orientation).toBe('portrait');
  expect(screen.getByRole('button', { name: 'Печать страницы' })).toBeTruthy();
  act(() => {
    window.location.hash = '/orders';
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    vi.advanceTimersByTime(200);
  });
  expect(sheets()).toHaveLength(2);
  expect(sheets()[0].parentElement?.dataset.orientation).toBe('landscape');
  expect(sheets().map((sheet) => sheet.innerHTML)).toEqual(['', '']);
  const print = vi.spyOn(window, 'print').mockImplementation(() => {});
  for (const number of [2, 1]) {
    fireEvent.click(screen.getByRole('button', { name: 'Печать страницы ' + number }));
    expect(sheets()[0].parentElement?.dataset.printPage).toBe(String(number));
    fireEvent(window, new Event('afterprint'));
    expect(sheets()[0].parentElement?.dataset.printPage).toBeUndefined();
  }
  expect(print).toHaveBeenCalledTimes(2);
  for (const name of ['Сохранить', 'Очистить бланк']) {
    expect((screen.getByRole('button', { name }) as HTMLButtonElement).disabled).toBe(true);
  }
});
