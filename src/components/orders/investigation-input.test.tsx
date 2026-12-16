// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { PropsWithChildren } from 'react';
import { BlankForm } from '../blank-form';
import { selectTestOrderPatient } from './order-test-patient';

vi.mock('../modal/modal', () => ({
  default: ({
    title,
    onClose,
    children,
  }: PropsWithChildren<{ title: string; onClose: () => void }>) => (
    <div role="dialog" aria-label={title}>
      <button onClick={onClose}>Закрыть</button>
      {children}
    </div>
  ),
}));

beforeEach(selectTestOrderPatient);

afterEach(() => {
  cleanup();
  window.sessionStorage.clear();
  window.localStorage.clear();
});
const paper = (index: number) =>
  document.querySelectorAll<HTMLTableElement>('.investigations')[index];
const open = () => {
  fireEvent.click(paper(0).rows[2].cells[1]);
  return within(screen.getByRole('dialog', { name: 'Назначение исследований' }));
};

it('toggles marks independently, edits temporal cells and restores the chart', () => {
  const view = render(<BlankForm page="orders" />);
  const dialog = open();
  const lab = dialog.getByRole('table', {
    name: 'Лабораторные исследования',
  }) as HTMLTableElement;
  const other = dialog.getByRole('table', {
    name: 'Коагулограмма и другие исследования',
  }) as HTMLTableElement;
  fireEvent.click(lab.rows[2].cells[1]);
  fireEvent.click(lab.rows[2].cells[2]);
  fireEvent.click(lab.rows[2].cells[2]);
  fireEvent.click(other.rows[2].cells[1]);
  fireEvent.click(other.rows[26].cells[3]);
  fireEvent.change(lab.rows[0].cells[1].querySelector('input')!, {
    target: { value: '11.12.2026' },
  });
  fireEvent.change(lab.rows[1].cells[1].querySelector('input')!, {
    target: { value: '09:30' },
  });
  expect(lab.rows[0].cells[1].querySelector('button[aria-pressed]')).toBeNull();
  expect(lab.rows[1].cells[1].querySelector('button[aria-pressed]')).toBeNull();
  fireEvent.click(dialog.getByRole('button', { name: 'Закрыть' }));
  expect(paper(0).rows[0].cells[1].textContent).toBe('11.12.2026');
  expect(paper(0).rows[1].cells[1].textContent).toBe('09:30');
  expect(paper(0).rows[2].cells[1].textContent).toBe('+');
  expect(paper(0).rows[2].cells[2].textContent).toBe('');
  expect(paper(1).rows[2].cells[1].textContent).toBe('+');
  expect(paper(1).rows[26].cells[3].textContent).toBe('+');
  view.unmount();
  render(<BlankForm page="orders" />);
  expect(paper(0).rows[0].cells[1].textContent).toBe('11.12.2026');
  expect(paper(0).rows[2].cells[1].textContent).toBe('+');
  expect(paper(1).rows[26].cells[3].textContent).toBe('+');
}, 30000);
