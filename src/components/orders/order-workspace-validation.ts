import { isStringRecord } from '../workspace-session/use-session-state';
import { emptyOrderForm, type OrderForm, type OrderWorkspace } from './order-workspace-model';
import type { PatientDetailsValues } from './patient-details-form';
import { isPrescriptionDrafts, PRESCRIPTION_ROW_COUNT } from './prescription-model';
import {
  CONTROLLED_MEDICATION_ROW_COUNT,
  isControlledMedicationDrafts,
} from './controlled-medication-model';

export const isOrderForm = (value: unknown): value is OrderForm => {
  if (!value || typeof value !== 'object') return false;
  const form = value as OrderForm;
  return (
    !!form.patient &&
    Object.keys(emptyOrderForm(null).patient).every(
      (key) => typeof form.patient[key as keyof PatientDetailsValues] === 'string',
    ) &&
    Array.isArray(form.prescriptions) &&
    form.prescriptions.length === PRESCRIPTION_ROW_COUNT &&
    isPrescriptionDrafts({ ...form.prescriptions }) &&
    Array.isArray(form.controlled) &&
    form.controlled.length === CONTROLLED_MEDICATION_ROW_COUNT &&
    isControlledMedicationDrafts({ ...form.controlled }) &&
    isStringRecord(form.investigations) &&
    (form.nutrition === undefined || typeof form.nutrition === 'string') &&
    (form.respiratorySupport === undefined || typeof form.respiratorySupport === 'string')
  );
};

export const isOrderWorkspace = (value: unknown): value is OrderWorkspace => {
  if (!value || typeof value !== 'object') return false;
  const state = value as OrderWorkspace;
  return (
    typeof state.date === 'string' &&
    isStringRecord(state.dates) &&
    !!state.forms &&
    typeof state.forms === 'object' &&
    !Array.isArray(state.forms) &&
    Object.values(state.forms).every(isOrderForm) &&
    (state.recipient === null ||
      (!!state.recipient &&
        Number.isSafeInteger(state.recipient.id) &&
        state.recipient.id > 0 &&
        typeof state.recipient.fullName === 'string' &&
        isStringRecord(state.recipient.profile)))
  );
};
