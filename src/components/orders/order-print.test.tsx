// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { BlankForm } from '../blank-form';
import { database } from '../../storage/sqlite/database-client';
import { cacheOrderWorkspace } from '../../storage/order-workspace-session';
import { readCurrentRecipient } from '../../storage/repositories/current-recipient';
import { changeOrderPatient, emptyOrderWorkspace } from './order-workspace-model';
import { selectTestOrderPatient } from './order-test-patient';
import { readFileSync } from 'node:fs';

afterEach(() => {
  cleanup();
  window.sessionStorage.clear();
  window.localStorage.clear();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it('keeps save notices outside the printable sheets and prints each selected sheet alone', async () => {
  selectTestOrderPatient();
  const state = emptyOrderWorkspace(readCurrentRecipient());
  cacheOrderWorkspace(changeOrderPatient(state, 'date', '2026-12-16'));
  vi.spyOn(database, 'saveOrderRecord').mockResolvedValue(undefined);
  render(<BlankForm page="orders" />);
  fireEvent.click(screen.getByRole('button', { name: 'Сохранить' }));
  const notice = await screen.findByText('Бланк сохранён');
  const paper = document.querySelector<HTMLElement>('.blank-sheets')!;
  expect(notice.matches('.app-shell[data-ward-form] > :not(.blank-sheets)')).toBe(true);
  expect(readFileSync('src/index.css', 'utf8')).toContain(
    '.app-shell[data-ward-form] > :not(.blank-sheets)',
  );
  expect(paper.contains(notice)).toBe(false);

  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    callback(0);
    return 0;
  });
  const print = vi.spyOn(window, 'print').mockImplementation(() => {
    expect(document.documentElement.dataset.raoPrintRotated).toBe('true');
    expect(paper.querySelectorAll('section:not([data-print-hidden])')).toHaveLength(1);
  });
  for (const number of [1, 2, 3]) {
    fireEvent.click(screen.getByRole('button', { name: `Печать страницы ${number}` }));
    expect(paper.dataset.printPage).toBe(String(number));
    act(() => window.dispatchEvent(new Event('afterprint')));
    expect(paper.querySelectorAll('section:not([data-print-hidden])')).toHaveLength(3);
  }
  expect(print).toHaveBeenCalledTimes(3);
});
