// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import type { PropsWithChildren } from 'react';
import { BlankForm } from '../blank-form';
import { orderGroupTitles } from './order-group-titles';

vi.mock('../modal/modal', () => ({
  ModalDismissButton: ({ children }: PropsWithChildren) => <button>{children}</button>,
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

afterEach(() => {
  cleanup();
  window.sessionStorage.clear();
});

it('opens a modal with the screenshot title for each of the nine groups', () => {
  render(<BlankForm page="orders" />);
  for (const [group, title] of Object.entries(orderGroupTitles)) {
    const element = document.querySelector<HTMLElement>(`[data-cell-group="${group}"]`);
    expect(element, group).not.toBeNull();
    fireEvent.click(element!);
    expect(screen.getByRole('dialog', { name: title })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Закрыть' }));
    expect(screen.queryByRole('dialog')).toBeNull();
  }
  expect(document.querySelectorAll('.blank-sheets > section')).toHaveLength(3);
});

it('shows edited patient data in the chart and restores it after remount', () => {
  const view = render(<BlankForm page="orders" />);
  fireEvent.click(document.querySelector<HTMLElement>('[data-cell-group="patientDetails"]')!);
  const dialog = screen.getByRole('dialog', { name: 'Основные данные' });
  fireEvent.change(dialog.querySelector<HTMLInputElement>('[name="medicalRecordNumber"]')!, {
    target: { value: '4567' },
  });
  fireEvent.change(dialog.querySelector<HTMLTextAreaElement>('[name="diagnosis"]')!, {
    target: { value: 'Тестовый диагноз' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Закрыть' }));
  expect(screen.getByRole('table', { name: 'Данные пациента и подписи' }).textContent).toContain(
    '4567',
  );
  expect(screen.getByRole('table', { name: 'Данные пациента и подписи' }).textContent).toContain(
    'Тестовый диагноз',
  );
  view.unmount();
  render(<BlankForm page="orders" />);
  expect(screen.getByRole('table', { name: 'Данные пациента и подписи' }).textContent).toContain(
    '4567',
  );
});

it('keeps the fluid-balance table outside the investigations group', () => {
  render(<BlankForm page="orders" />);
  const tables = document.querySelectorAll('.investigations[data-cell-group="investigations"]');
  expect(tables).toHaveLength(2);
  const balance = screen.getByRole('table', { name: 'Гидробаланс' });
  fireEvent.mouseOver(balance.querySelector('td')!);
  expect(document.querySelector('[data-group-highlight]')).toBeNull();
  fireEvent.click(balance.querySelector('td')!);
  expect(screen.queryByRole('dialog')).toBeNull();
  fireEvent.mouseOver(tables[0].querySelector('td')!);
  expect(tables[0].hasAttribute('data-group-highlight')).toBe(true);
  expect(tables[1].hasAttribute('data-group-highlight')).toBe(true);
  expect(balance.hasAttribute('data-group-highlight')).toBe(false);
  fireEvent.click(tables[1].querySelector('td')!);
  expect(screen.getByRole('dialog', { name: 'Назначения' })).toBeTruthy();
});
