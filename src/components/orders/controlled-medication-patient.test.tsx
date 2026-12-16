// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { PropsWithChildren } from 'react';
import { BlankForm } from '../blank-form';
import { selectTestOrderPatient } from './order-test-patient';
import { adoptCurrentRecipientFromValues } from '../../storage/repositories/current-recipient';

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

const open = (group: string, title: string) => {
  fireEvent.click(document.querySelector<HTMLElement>(`[data-cell-group="${group}"]`)!);
  return within(screen.getByRole('dialog', { name: title }));
};
const close = () => fireEvent.click(screen.getByRole('button', { name: 'Закрыть' }));
const medicationPatient = () => document.querySelector('.medication-patient')!;
const mainChart = () => document.querySelector('.patient-chart')!;

it('shows the same patient in both editors and restores updated profile data', () => {
  const view = render(<BlankForm page="orders" />);
  const main = open('patientDetails', 'Основные данные');
  expect(main.getByText('Иванов Иван Иванович')).toBeTruthy();
  expect(main.getByText('01.12.1990')).toBeTruthy();
  expect(main.queryByRole('textbox', { name: 'Диагноз' })).toBeNull();
  close();
  const medication = open('medicationPatient', 'Данные пациента');
  expect(medication.getByText('Иванов Иван Иванович')).toBeTruthy();
  expect(medication.getByRole('button', { name: 'Редактировать данные пациента' })).toBeTruthy();
  close();
  view.unmount();

  adoptCurrentRecipientFromValues({
    recipientId: '1',
    recipientName: 'Иванов Иван Иванович',
    recipientBirthDate: '1990-12-01',
    medicalRecordNumber: '7890',
    diagnosis: 'Уточнённый диагноз',
  });
  render(<BlankForm page="orders" />);
  expect(mainChart().textContent).toContain('7890');
  expect(mainChart().textContent).toContain('Уточнённый диагноз');
  expect(medicationPatient().textContent).toContain('Дата рождения: 01.12.1990');
  expect(medicationPatient().textContent).toContain('Диагноз: Уточнённый диагноз');

  const restored = open('patientDetails', 'Основные данные');
  expect(restored.getByText('7890')).toBeTruthy();
  expect(restored.getByText('Уточнённый диагноз')).toBeTruthy();
  close();
});
