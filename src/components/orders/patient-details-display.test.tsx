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

it('uses the selected patient and calculates age from the birth date and chart date', () => {
  const view = render(<BlankForm page="orders" />);
  fireEvent.click(document.querySelector<HTMLElement>('[data-cell-group="patientDetails"]')!);
  const dialog = screen.getByRole('dialog', { name: 'Основные данные' });
  const patient = within(screen.getByRole('group', { name: 'Пациент' }));
  expect(patient.getByText('Иванов Иван Иванович')).toBeTruthy();
  expect(patient.getByText('01.12.1990')).toBeTruthy();
  expect(patient.getByRole('button', { name: 'Редактировать данные пациента' })).toBeTruthy();
  expect(patient.getByRole('button', { name: 'База данных пациентов' })).toBeTruthy();
  expect(patient.getByRole('button', { name: 'Отменить выбор' })).toBeTruthy();
  expect(
    screen.getByRole('group', { name: 'Пациент' }).querySelector('input, textarea'),
  ).toBeNull();
  expect(dialog.querySelector('[name="weight"]')).toBeTruthy();
  fireEvent.change(dialog.querySelector<HTMLInputElement>('[name="admissionDate"]')!, {
    target: { value: '28.11.2026' },
  });
  fireEvent.change(dialog.querySelector<HTMLInputElement>('[name="date"]')!, {
    target: { value: '30.11.2026' },
  });
  expect(patient.getByText('35 лет')).toBeTruthy();
  const stay = screen.getByRole('status', { name: 'Сутки пребывания' });
  expect(stay.textContent).toBe('Пребывает в реанимационном отделении: 3-е сутки');
  expect(stay.querySelector('br')).toBeNull();
  expect(stay.querySelector('strong')).toBeNull();
  expect(screen.getByRole('table', { name: 'Данные пациента и подписи' }).textContent).toContain(
    'Возраст: 35 лет',
  );
  fireEvent.change(dialog.querySelector<HTMLInputElement>('[name="date"]')!, {
    target: { value: '01.12.2026' },
  });
  expect(patient.getByText('36 лет')).toBeTruthy();
  fireEvent.change(dialog.querySelector<HTMLInputElement>('[name="weight"]')!, {
    target: { value: '70.5' },
  });
  expect(screen.getByRole('table', { name: 'Данные пациента и подписи' }).textContent).toContain(
    'Масса тела: 70,5 кг',
  );
  expect(screen.getByRole('status', { name: 'Сутки пребывания' }).textContent).toBe(
    'Пребывает в реанимационном отделении: 4-е сутки',
  );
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
  expect(screen.getByRole('table', { name: 'Данные пациента и подписи' }).textContent).toContain(
    'Масса тела: 70,5 кг',
  );
});
