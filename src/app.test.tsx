// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import App from './app';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

it('opens a single blank portrait diary by default and switches to three landscape order sheets', () => {
  window.history.replaceState(null, '', '#/');
  vi.useFakeTimers();
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) =>
    setTimeout(() => callback(0), 16),
  );
  vi.stubGlobal('cancelAnimationFrame', (id: number) => clearTimeout(id));
  render(<App />);
  const sheets = () => [...document.querySelectorAll('[data-document-paper] section')];
  expect(sheets()).toHaveLength(1);
  expect(sheets()[0].innerHTML).toBe('');
  expect(sheets()[0].parentElement?.dataset.orientation).toBe('portrait');
  expect(screen.getByRole('button', { name: 'Печать страницы' })).toBeTruthy();
  act(() => {
    window.location.hash = '/orders';
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    vi.advanceTimersByTime(200);
  });
  expect(sheets()).toHaveLength(3);
  expect(sheets()[0].parentElement?.dataset.orientation).toBe('landscape');
  const prescriptions = screen.getByRole('table', { name: 'Почасовые назначения' });
  expect(sheets()[0].contains(prescriptions)).toBe(true);
  expect([...prescriptions.querySelectorAll('tbody')].map((group) => group.rows.length)).toEqual([
    18, 5, 10,
  ]);
  expect(sheets()[1].contains(screen.getByRole('table', { name: 'Мониторинг' }))).toBe(true);
  expect(screen.getByRole('table', { name: 'Гидробаланс' })).toBeTruthy();
  const controlled = screen.getByRole('table', { name: 'Назначения НС и ПВ' });
  expect(sheets()[2].contains(controlled)).toBe(true);
  expect(controlled.querySelectorAll('thead th')).toHaveLength(8);
  expect(controlled.querySelectorAll('tbody tr')).toHaveLength(13);
  const printedLayouts: string[] = [];
  const print = vi.spyOn(window, 'print').mockImplementation(() => {
    printedLayouts.push(document.documentElement.dataset.raoPrintRotated ?? '');
    expect(document.querySelector('.app-shell > style')?.textContent).toContain('A4 portrait');
  });
  for (const number of [3, 1, 2]) {
    fireEvent.click(screen.getByRole('button', { name: 'Печать страницы ' + number }));
    expect(sheets()[0].parentElement?.dataset.printPage).toBe(String(number));
    expect(sheets().filter((sheet) => !sheet.hasAttribute('data-print-hidden'))).toEqual([
      sheets()[number - 1],
    ]);
    expect(document.documentElement.dataset.raoPrintRotated).toBe('true');
    act(() => vi.advanceTimersByTime(40));
    fireEvent(window, new Event('afterprint'));
    expect(sheets().some((sheet) => sheet.hasAttribute('data-print-hidden'))).toBe(false);
    expect(sheets()[0].parentElement?.dataset.printPage).toBeUndefined();
    expect(document.documentElement.dataset.raoPrintRotated).toBeUndefined();
  }
  expect(print).toHaveBeenCalledTimes(3);
  expect(printedLayouts).toEqual(['true', 'true', 'true']);
  expect((screen.getByRole('button', { name: 'Сохранить' }) as HTMLButtonElement).disabled).toBe(
    true,
  );
  expect(screen.queryByRole('button', { name: 'Очистить бланк' })).toBeNull();
});

it('prints the diary in portrait without rotating it', () => {
  window.history.replaceState(null, '', '#/');
  vi.useFakeTimers();
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) =>
    setTimeout(() => callback(0), 16),
  );
  vi.stubGlobal('cancelAnimationFrame', (id: number) => clearTimeout(id));
  const print = vi.spyOn(window, 'print').mockImplementation(() => {
    expect(document.documentElement.dataset.raoPrintRotated).toBeUndefined();
    expect(document.querySelector('.app-shell > style')?.textContent).toContain('A4 portrait');
  });
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'Печать страницы' }));
  act(() => vi.advanceTimersByTime(40));
  expect(print).toHaveBeenCalledOnce();
});
