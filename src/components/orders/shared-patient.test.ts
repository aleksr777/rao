// @vitest-environment jsdom
import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import {
  adoptCurrentRecipientFromValues,
  clearCurrentRecipientIfMatches,
} from '../../storage/repositories/current-recipient';
import { forgetCachedOrderRecipient } from '../../storage/order-workspace-session';
import { useOrderWorkspace } from './use-order-workspace';

afterEach(() => {
  cleanup();
  window.sessionStorage.clear();
  window.localStorage.clear();
});

const first = { recipientId: '1', recipientName: 'Первый пациент', diagnosis: 'Исходный' };
const second = { recipientId: '2', recipientName: 'Второй пациент' };
const orders = () => renderHook(() => useOrderWorkspace(true));

it('keeps the active orders when the patient profile changes in a transfusion form', () => {
  adoptCurrentRecipientFromValues(first);
  const initial = orders();
  act(() => {
    initial.result.current.patient.change('date', '2026-12-10');
    initial.result.current.patient.change('weight', '70');
    initial.result.current.patient.change('medicalRecordNumber', '123');
  });
  initial.unmount();
  adoptCurrentRecipientFromValues({ ...first, diagnosis: 'Обновлённый' });
  expect(orders().result.current.patient.values).toMatchObject({
    diagnosis: 'Обновлённый',
    date: '2026-12-10',
    weight: '70',
    medicalRecordNumber: '123',
  });
});

it('honours switching and deselection in another form without mixing patient drafts', () => {
  adoptCurrentRecipientFromValues(first);
  const initial = orders();
  act(() => initial.result.current.prescriptions.change(0, { medication: 'Препарат А' }));
  initial.unmount();

  adoptCurrentRecipientFromValues(second);
  const switched = orders();
  expect(switched.result.current.patient.values.fullName).toBe(second.recipientName);
  expect(switched.result.current.prescriptions.values[0].medication).toBe('');
  switched.unmount();

  clearCurrentRecipientIfMatches(2);
  const disconnected = orders();
  expect(disconnected.result.current.recipient).toBeNull();
  expect(disconnected.result.current.patient.values.fullName).toBe('');
  disconnected.unmount();

  forgetCachedOrderRecipient(2);
  adoptCurrentRecipientFromValues(first);
  expect(orders().result.current.prescriptions.values[0].medication).toBe('Препарат А');
});
