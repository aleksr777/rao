// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { BlankForm } from '../blank-form';
import { useOrderWorkspace } from './use-order-workspace';
import { selectTestOrderPatient } from './order-test-patient';

afterEach(() => {
  cleanup();
  window.sessionStorage.clear();
  window.localStorage.clear();
});

it('blocks all order editors and saving until a patient is selected', () => {
  render(<BlankForm page="orders" />);
  expect(
    screen.getByText('Выберите пациента из базы данных для заполнения назначений.'),
  ).toBeTruthy();
  expect((screen.getByRole('button', { name: 'Сохранить' }) as HTMLButtonElement).disabled).toBe(
    true,
  );
  for (const group of [
    'patientDetails',
    'prescriptions:0',
    'investigations',
    'controlledMedications:0',
  ]) {
    fireEvent.click(document.querySelector(`[data-cell-group="${group}"]`)!);
    expect(screen.queryByRole('dialog')).toBeNull();
  }
});

it('rejects unbound edits and prevents overwriting the selected patient identity', () => {
  const blank = renderHook(() => useOrderWorkspace(true));
  act(() => blank.result.current.prescriptions.change(0, { medication: 'Препарат А' }));
  expect(blank.result.current.prescriptions.values[0].medication).toBe('');
  blank.unmount();
  selectTestOrderPatient();
  const chosen = renderHook(() => useOrderWorkspace(true));
  act(() => {
    chosen.result.current.patient.change('fullName', 'Другой пациент');
    chosen.result.current.patient.change('birthDate', '1995-01-01');
    chosen.result.current.patient.change('date', '2026-12-16');
    chosen.result.current.prescriptions.change(0, { medication: 'Препарат А' });
  });
  expect(chosen.result.current.patient.values.fullName).toBe('Иванов Иван Иванович');
  expect(chosen.result.current.patient.values.birthDate).toBe('1990-12-01');
  expect(chosen.result.current.prescriptions.values[0].medication).toBe('Препарат А');
  expect(chosen.result.current.canSave).toBe(true);
});
