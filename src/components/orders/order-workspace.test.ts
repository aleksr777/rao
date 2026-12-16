import { expect, it } from 'vitest';
import {
  activeOrder,
  changeOrderPatient,
  emptyOrderWorkspace,
  selectOrderRecipient,
  updateOrder,
} from './order-workspace-model';

it('keeps orders isolated by date and carries undated entries into the first date', () => {
  let state = emptyOrderWorkspace({ id: 2, fullName: 'Тестовый пациент', profile: {} });
  const first = activeOrder(state);
  state = updateOrder(state, {
    ...first,
    prescriptions: first.prescriptions.map((item, index) =>
      index === 0 ? { ...item, medication: 'Препарат А', hours: ['10'] } : item,
    ),
    investigations: { 'lab:2:0': '+' },
  });
  state = changeOrderPatient(state, 'date', '2026-12-11');
  expect(activeOrder(state).prescriptions[0].medication).toBe('Препарат А');
  state = changeOrderPatient(state, 'date', '2026-12-12');
  expect(activeOrder(state).patient.fullName).toBe('Тестовый пациент');
  expect(activeOrder(state).prescriptions[0].medication).toBe('');
  expect(activeOrder(state).investigations).toEqual({});
  state = changeOrderPatient(state, 'date', '2026-12-11');
  expect(activeOrder(state).prescriptions[0].hours).toEqual(['10']);
  expect(activeOrder(state).investigations).toEqual({ 'lab:2:0': '+' });
  state = selectOrderRecipient(state, { id: 1, fullName: 'Другой пациент', profile: {} });
  expect(activeOrder(state).prescriptions[0].medication).toBe('');
  expect(activeOrder(state).patient.fullName).toBe('Другой пациент');
});

it('does not resurrect old undated prescriptions when the date is cleared and changed', () => {
  let state = emptyOrderWorkspace({ id: 2, fullName: 'Тестовый пациент', profile: {} });
  const first = activeOrder(state);
  state = updateOrder(state, {
    ...first,
    prescriptions: first.prescriptions.map((item, index) =>
      index === 0 ? { ...item, medication: 'Препарат А', hours: ['10'] } : item,
    ),
  });
  state = changeOrderPatient(state, 'date', '2026-12-11');
  expect(activeOrder(state).prescriptions[0].medication).toBe('Препарат А');
  state = changeOrderPatient(state, 'date', '');
  expect(activeOrder(state).prescriptions[0].medication).toBe('');
  state = changeOrderPatient(state, 'date', '2026-12-12');
  expect(activeOrder(state).prescriptions[0].medication).toBe('');
  state = changeOrderPatient(state, 'date', '2026-12-11');
  expect(activeOrder(state).prescriptions[0].medication).toBe('Препарат А');
});
