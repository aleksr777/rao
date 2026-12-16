import type { CurrentRecipient } from '../../storage/repositories/current-recipient';
import { isStringRecord, readSessionState } from '../workspace-session/use-session-state';
import { isPrescriptionDrafts, type Prescription } from './prescription-model';
import {
  isControlledMedicationDrafts,
  type ControlledMedication,
} from './controlled-medication-model';
import {
  emptyOrderForm,
  emptyOrderWorkspace,
  formKey,
  patientKey,
  type OrderWorkspace,
} from './order-workspace-model';

export const readLegacyOrderWorkspace = (recipient: CurrentRecipient | null): OrderWorkspace => {
  const state = emptyOrderWorkspace(recipient);
  if (!recipient) return state;
  const patient = emptyOrderForm(recipient).patient;
  const prefix = String(recipient?.id ?? 'unselected') + ':';
  const details = readSessionState<Record<string, string>>(
    'rao:ui:orders:patient-details',
    {},
    isStringRecord,
  );
  for (const [field, value] of Object.entries(details)) {
    if (field.startsWith(prefix) && field.slice(prefix.length) in patient)
      Object.assign(patient, { [field.slice(prefix.length)]: value });
  }
  if (patient.allergiesStatus !== 'none' && patient.allergiesStatus !== 'detected')
    patient.allergiesStatus = patient.allergies.trim() ? 'detected' : '';
  const prescriptions = readSessionState<Record<string, Prescription>>(
    'rao:ui:orders:prescriptions',
    {},
    isPrescriptionDrafts,
  );
  const controlled = readSessionState<Record<string, ControlledMedication>>(
    'rao:ui:orders:controlled-medications',
    {},
    isControlledMedicationDrafts,
  );
  const investigations = readSessionState<Record<string, string>>(
    'rao:ui:orders:investigations',
    {},
    isStringRecord,
  );
  const dates = new Set([patient.date]);
  const start = JSON.stringify([recipient?.id ?? null]).slice(0, -1) + ',';
  for (const key of [
    ...Object.keys(prescriptions),
    ...Object.keys(controlled),
    ...Object.keys(investigations),
  ]) {
    if (!key.startsWith(start)) continue;
    const match = /^"([^"]*)"/.exec(key.slice(start.length));
    if (match) dates.add(match[1]);
  }
  for (const date of dates) {
    const form = emptyOrderForm(recipient, date);
    form.patient = { ...patient, date };
    const key = (row: number) => JSON.stringify([recipient?.id ?? null, date, row]);
    form.prescriptions = form.prescriptions.map((item, row) => prescriptions[key(row)] ?? item);
    form.controlled = form.controlled.map((item, row) => controlled[key(row)] ?? item);
    const cellPrefix = JSON.stringify([recipient?.id ?? null, date]) + ':';
    form.investigations = Object.fromEntries(
      Object.entries(investigations)
        .filter(([cell]) => cell.startsWith(cellPrefix))
        .map(([cell, value]) => [cell.slice(cellPrefix.length), value]),
    );
    state.forms[formKey(recipient, date)] = form;
  }
  state.date = patient.date;
  state.dates[patientKey(recipient)] = patient.date;
  return state;
};
