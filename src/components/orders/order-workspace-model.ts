import type { CurrentRecipient } from '../../storage/repositories/current-recipient';
import type { PatientDetailsField, PatientDetailsValues } from './patient-details-form';
import { emptyPrescription, PRESCRIPTION_ROW_COUNT, type Prescription } from './prescription-model';
import {
  CONTROLLED_MEDICATION_ROW_COUNT,
  emptyControlledMedication,
  type ControlledMedication,
} from './controlled-medication-model';
import type { InvestigationValues } from './investigation-model';
import { dateParts } from '../form-input/temporal-value';
import { calculateStayDay } from './stay-day';
import { formatRecipientAge } from '../transfusion-protocol/recipient-demographics';

export type OrderForm = {
  patient: PatientDetailsValues;
  prescriptions: Prescription[];
  controlled: ControlledMedication[];
  investigations: InvestigationValues;
};

export type OrderWorkspace = {
  recipient: CurrentRecipient | null;
  date: string;
  dates: Record<string, string>;
  forms: Record<string, OrderForm>;
};

export const patientKey = (recipient: CurrentRecipient | null) => String(recipient?.id ?? 'manual');
export const formKey = (recipient: CurrentRecipient | null, date: string) =>
  JSON.stringify([recipient?.id ?? null, date]);

export const emptyOrderForm = (recipient: CurrentRecipient | null, date = ''): OrderForm => ({
  patient: {
    medicalRecordNumber: recipient?.profile.medicalRecordNumber ?? '',
    admissionDate: '',
    fullName: recipient?.fullName ?? '',
    birthDate: recipient?.profile.recipientBirthDate ?? '',
    diagnosis: recipient?.profile.diagnosis ?? '',
    date,
    stayDay: '',
    age: '',
    weight: '',
    allergies: '',
    allergiesStatus: '',
  },
  prescriptions: Array.from({ length: PRESCRIPTION_ROW_COUNT }, () => emptyPrescription),
  controlled: Array.from(
    { length: CONTROLLED_MEDICATION_ROW_COUNT },
    () => emptyControlledMedication,
  ),
  investigations: {},
});

export const emptyOrderWorkspace = (recipient: CurrentRecipient | null): OrderWorkspace => ({
  recipient,
  date: '',
  dates: {},
  forms: {},
});

export const activeOrder = (state: OrderWorkspace) =>
  state.forms[formKey(state.recipient, state.date)] ?? emptyOrderForm(state.recipient, state.date);

export const calculatedPatient = (patient: PatientDetailsValues): PatientDetailsValues => ({
  ...patient,
  age: formatRecipientAge(patient.birthDate, patient.date),
  stayDay: calculateStayDay(patient.admissionDate, patient.date),
});

export const updateOrder = (state: OrderWorkspace, form: OrderForm): OrderWorkspace => ({
  ...state,
  forms: { ...state.forms, [formKey(state.recipient, state.date)]: form },
});

export const changeOrderDate = (state: OrderWorkspace, date: string): OrderWorkspace => {
  if (date === state.date) return state;
  const previous = activeOrder(state);
  const next = {
    ...state,
    date,
    dates: { ...state.dates, [patientKey(state.recipient)]: date },
  };
  if (state.forms[formKey(state.recipient, date)]) return next;
  const form = state.date
    ? { ...emptyOrderForm(state.recipient, date), patient: { ...previous.patient, date } }
    : { ...previous, patient: { ...previous.patient, date } };
  return updateOrder(next, form);
};

export const changeOrderPatient = (
  state: OrderWorkspace,
  field: PatientDetailsField,
  value: string,
) => {
  if (field === 'date') return changeOrderDate(state, value);
  const form = activeOrder(state);
  return updateOrder(state, { ...form, patient: { ...form.patient, [field]: value } });
};

export const selectOrderRecipient = (
  state: OrderWorkspace,
  recipient: CurrentRecipient | null,
): OrderWorkspace => ({
  ...state,
  recipient,
  date: state.dates[patientKey(recipient)] ?? '',
});

export const canSaveOrder = (form: OrderForm, recipient: CurrentRecipient | null) =>
  Boolean(
    dateParts(form.patient.date) &&
    form.patient.fullName.trim() &&
    (recipient || form.patient.medicalRecordNumber.trim() || dateParts(form.patient.birthDate)),
  );

export const archivePatientKey = (form: OrderForm, recipient: CurrentRecipient | null) =>
  recipient
    ? `recipient:${recipient.id}`
    : JSON.stringify([
        form.patient.fullName.trim().replace(/\s+/g, ' ').toLocaleLowerCase('ru-RU'),
        form.patient.birthDate,
        form.patient.medicalRecordNumber.trim(),
      ]);
