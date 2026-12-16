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

const open = (group: string, title: string) => {
  fireEvent.click(document.querySelector<HTMLElement>(`[data-cell-group="${group}"]`)!);
  return screen.getByRole('dialog', { name: title });
};

const field = (dialog: HTMLElement, name: string) =>
  dialog.querySelector<HTMLInputElement | HTMLTextAreaElement>(`[name="${name}"]`)!;
const change = (dialog: HTMLElement, name: string, value: string) =>
  fireEvent.change(field(dialog, name), { target: { value } });
const close = () => fireEvent.click(screen.getByRole('button', { name: 'Закрыть' }));
const medicationPatient = () => document.querySelector('.medication-patient')!;
const mainChart = () => document.querySelector('.patient-chart')!;

it('synchronizes patient details in both directions and restores them on remount', () => {
  const view = render(<BlankForm page="orders" />);
  const main = open('patientDetails', 'Основные данные');
  expect((field(main, 'fullName') as HTMLInputElement).readOnly).toBe(true);
  expect((field(main, 'birthDate') as HTMLInputElement).readOnly).toBe(true);
  change(main, 'medicalRecordNumber', '4567');
  change(main, 'diagnosis', 'Тестовый диагноз');
  close();

  expect(medicationPatient().textContent).toContain('Пациент: Иванов Иван Иванович');
  expect(medicationPatient().textContent).toContain('Дата рождения: 01.12.1990');
  expect(medicationPatient().textContent).toContain('Номер истории болезни: 4567');
  expect(medicationPatient().textContent).toContain('Диагноз: Тестовый диагноз');

  const medication = open('medicationPatient', 'Данные пациента');
  expect(field(medication, 'fullName').value).toBe('Иванов Иван Иванович');
  expect(field(medication, 'birthDate').value).toBe('01.12.1990');
  expect(field(medication, 'medicalRecordNumber').value).toBe('4567');
  expect(field(medication, 'diagnosis').value).toBe('Тестовый диагноз');
  change(medication, 'medicalRecordNumber', '7890');
  change(medication, 'diagnosis', 'Уточнённый диагноз');
  close();

  expect(mainChart().textContent).toContain('Иванов Иван Иванович');
  expect(mainChart().textContent).toContain('7890');
  expect(mainChart().textContent).toContain('Уточнённый диагноз');
  expect(medicationPatient().textContent).toContain('Дата рождения: 01.12.1990');

  view.unmount();
  render(<BlankForm page="orders" />);
  const restored = open('patientDetails', 'Основные данные');
  expect(field(restored, 'fullName').value).toBe('Иванов Иван Иванович');
  expect(field(restored, 'birthDate').value).toBe('01.12.1990');
  expect(field(restored, 'medicalRecordNumber').value).toBe('7890');
  expect(field(restored, 'diagnosis').value).toBe('Уточнённый диагноз');
  close();
  expect(medicationPatient().textContent).toContain('Диагноз: Уточнённый диагноз');
});
