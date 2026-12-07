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

it('edits the name and calculates age from the birth date and chart date', () => {
  const view = render(<BlankForm page="orders" />);
  fireEvent.click(document.querySelector<HTMLElement>('[data-cell-group="patientDetails"]')!);
  const dialog = screen.getByRole('dialog', { name: 'Основные данные' });
  const fields = dialog.querySelector('.ui-form-grid')!;
  expect(
    [...fields.children[0].querySelectorAll('input[name]')].map((input) =>
      input.getAttribute('name'),
    ),
  ).toEqual(['medicalRecordNumber', 'admissionDate']);
  expect(fields.children[1].querySelector('[name="date"]')).toBeTruthy();
  expect(fields.children[1].querySelector('output[aria-label="Сутки пребывания"]')).toBeTruthy();
  expect(dialog.querySelector('label:has([name="date"])')?.textContent).toContain(
    'Дата назначений',
  );
  expect(fields.children[2].querySelector('[name="fullName"]')).toBeTruthy();
  expect(fields.children[3].querySelector('[name="birthDate"]')).toBeTruthy();
  expect(fields.children[3].querySelector('output[aria-label="Возраст"]')).toBeTruthy();
  expect(dialog.querySelector('[name="stayDay"]')).toBeNull();

  expect(screen.queryByRole('button', { name: 'Показать сохранённые имена пациентов' })).toBeNull();
  fireEvent.change(dialog.querySelector<HTMLInputElement>('[name="fullName"]')!, {
    target: { value: 'Иванов Иван Иванович' },
  });
  expect((dialog.querySelector('[name="fullName"]') as HTMLInputElement).value).toBe(
    'Иванов Иван Иванович',
  );

  fireEvent.change(dialog.querySelector<HTMLInputElement>('[name="birthDate"]')!, {
    target: { value: '01.12.1990' },
  });
  fireEvent.change(dialog.querySelector<HTMLInputElement>('[name="admissionDate"]')!, {
    target: { value: '28.11.2026' },
  });
  fireEvent.change(dialog.querySelector<HTMLInputElement>('[name="date"]')!, {
    target: { value: '30.11.2026' },
  });
  expect(screen.getByRole('status', { name: 'Возраст' }).textContent).toBe('35 лет');
  expect(screen.getByRole('status', { name: 'Сутки пребывания' }).textContent).toBe('3-е сутки');
  expect(screen.getByRole('table', { name: 'Данные пациента и подписи' }).textContent).toContain(
    'Возраст: 35 лет',
  );
  fireEvent.change(dialog.querySelector<HTMLInputElement>('[name="date"]')!, {
    target: { value: '01.12.2026' },
  });
  expect(screen.getByRole('status', { name: 'Возраст' }).textContent).toBe('36 лет');
  expect(screen.getByRole('status', { name: 'Сутки пребывания' }).textContent).toBe('4-е сутки');
  expect(screen.getByRole('table', { name: 'Данные пациента и подписи' }).textContent).toContain(
    '4-е сутки',
  );
  fireEvent.click(screen.getByRole('button', { name: 'Закрыть' }));
  view.unmount();
  render(<BlankForm page="orders" />);
  expect(screen.getByRole('table', { name: 'Данные пациента и подписи' }).textContent).toContain(
    'Возраст: 36 лет',
  );
  expect(screen.getByRole('table', { name: 'Данные пациента и подписи' }).textContent).toContain(
    '4-е сутки',
  );
});
