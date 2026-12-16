// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { PropsWithChildren } from 'react';
import { BlankForm } from '../blank-form';
import { selectTestOrderPatient } from './order-test-patient';
import { orderGroupTitles } from './order-group-titles';
import { getPrescriptionRow, prescriptionGroupId } from './prescription-model';
import { controlledMedicationGroupId } from './controlled-medication-model';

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

vi.mock('../../storage/repositories/saved-options', () => ({
  loadSavedOptions: vi.fn(async () => []),
  subscribeSavedOptions: () => () => undefined,
}));

beforeEach(selectTestOrderPatient);

afterEach(() => {
  cleanup();
  window.sessionStorage.clear();
  window.localStorage.clear();
});

it('opens a modal with the screenshot title for each of the nine groups', () => {
  render(<BlankForm page="orders" />);
  for (const [group, title] of Object.entries(orderGroupTitles)) {
    const row = getPrescriptionRow(group);
    const id =
      group === 'controlledMedications'
        ? controlledMedicationGroupId(0)
        : row === null
          ? group
          : prescriptionGroupId(row);
    const element = document.querySelector<HTMLElement>(`[data-cell-group="${id}"]`);
    expect(element, group).not.toBeNull();
    fireEvent.click(element!);
    expect(
      screen.getByRole('dialog', {
        name: row !== null || group === 'controlledMedications' ? `${title}: строка 1` : title,
      }),
    ).toBeTruthy();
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
