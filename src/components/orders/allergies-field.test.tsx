// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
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

it('prints the selected allergy status and preserves the description across switches and reloads', () => {
  const view = render(<BlankForm page="orders" />);
  const allergyCell = () =>
    screen.getByRole('table', { name: 'Данные пациента и подписи' }).querySelectorAll('td')[8]!;
  expect(allergyCell().textContent).toBe('Аллергические реакции: ');

  fireEvent.click(document.querySelector<HTMLElement>('[data-cell-group="patientDetails"]')!);
  const dialog = screen.getByRole('dialog', { name: 'Основные данные' });
  const none = screen.getByRole('radio', { name: 'Не выявлены' });
  const detected = screen.getByRole('radio', { name: 'Выявлены' });
  expect(none).toHaveProperty('checked', false);
  expect(detected).toHaveProperty('checked', false);
  expect(dialog.querySelector('[name="allergies"]')).toBeNull();

  fireEvent.click(none);
  expect(allergyCell().textContent).toBe('Аллергические реакции: не выявлены');
  fireEvent.click(detected);
  expect(allergyCell().textContent).toBe('Аллергические реакции: ');
  const description = screen.getByRole('textbox', { name: 'Описание аллергических реакций' });
  expect(description.closest('[data-animated-reveal]')?.getAttribute('aria-hidden')).toBe('false');
  fireEvent.change(description, { target: { value: 'Пенициллин: крапивница' } });
  expect(allergyCell().textContent).toBe('Аллергические реакции: Пенициллин: крапивница');

  fireEvent.click(none);
  expect(allergyCell().textContent).toBe('Аллергические реакции: не выявлены');
  fireEvent.click(detected);
  expect(screen.getByRole('textbox', { name: 'Описание аллергических реакций' })).toHaveProperty(
    'value',
    'Пенициллин: крапивница',
  );
  expect(allergyCell().textContent).toBe('Аллергические реакции: Пенициллин: крапивница');
  fireEvent.click(detected);
  expect(allergyCell().textContent).toBe('Аллергические реакции: ');

  view.unmount();
  render(<BlankForm page="orders" />);
  expect(allergyCell().textContent).toBe('Аллергические реакции: ');
  fireEvent.click(document.querySelector<HTMLElement>('[data-cell-group="patientDetails"]')!);
  fireEvent.click(screen.getByRole('radio', { name: 'Выявлены' }));
  expect(screen.getByRole('textbox', { name: 'Описание аллергических реакций' })).toHaveProperty(
    'value',
    'Пенициллин: крапивница',
  );
  expect(allergyCell().textContent).toBe('Аллергические реакции: Пенициллин: крапивница');
});

it('keeps allergy text saved before the radio options were introduced', () => {
  window.sessionStorage.setItem(
    'rao:ui:orders:patient-details',
    JSON.stringify({ '1:allergies': 'Латекс: сыпь' }),
  );
  render(<BlankForm page="orders" />);
  expect(screen.getByRole('table', { name: 'Данные пациента и подписи' }).textContent).toContain(
    'Аллергические реакции: Латекс: сыпь',
  );
  fireEvent.click(document.querySelector<HTMLElement>('[data-cell-group="patientDetails"]')!);
  expect(screen.getByRole('radio', { name: 'Выявлены' })).toHaveProperty('checked', true);
  expect(screen.getByRole('textbox', { name: 'Описание аллергических реакций' })).toHaveProperty(
    'value',
    'Латекс: сыпь',
  );
});
