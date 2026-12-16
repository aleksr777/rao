import type { CurrentRecipient } from '../../storage/repositories/current-recipient';
import type { PatientDetailsField, PatientDetailsValues } from './patient-details-form';
import { emptyPrescription, PRESCRIPTION_ROW_COUNT, type Prescription } from './prescription-model';
import {
  CONTROLLED_MEDICATION_ROW_COUNT,
  emptyControlledMedication,
  type ControlledMedication,
} from './controlled-medication-model';
import type { InvestigationValues } from './investigation-model';
import { calculateStayDay } from './stay-day';
import { orderPatientProfile } from './order-patient-profile';
import { formatRecipientAge } from '../transfusion-protocol/recipient-demographics';

export type OrderNoteField = 'nutrition' | 'respiratorySupport';

export type OrderNotes = Partial<Record<OrderNoteField, string>>;

export type OrderForm = OrderNotes & {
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
    ...orderPatientProfile(recipient),
    admissionDate: '',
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
  (state.recipient ? state.forms[formKey(state.recipient, state.date)] : undefined) ??
  emptyOrderForm(state.recipient, state.recipient ? state.date : '');

export const calculatedPatient = (patient: PatientDetailsValues): PatientDetailsValues => ({
  ...patient,
  age: formatRecipientAge(patient.birthDate, patient.date),
  stayDay: calculateStayDay(patient.admissionDate, patient.date),
});

export const updateOrder = (state: OrderWorkspace, form: OrderForm): OrderWorkspace =>
  state.recipient
    ? { ...state, forms: { ...state.forms, [formKey(state.recipient, state.date)]: form } }
    : state;

export const changeOrderDate = (state: OrderWorkspace, date: string): OrderWorkspace => {
  if (!state.recipient || date === state.date) return state;
  const previous = activeOrder(state);
  const next = {
    ...state,
    date,
    dates: { ...state.dates, [patientKey(state.recipient)]: date },
  };
  const forms = { ...state.forms };
  // An undated draft is consumed once, not reused for later treatment dates.
  if (!state.date && date && !forms[formKey(state.recipient, date)])
    delete forms[formKey(state.recipient, '')];
  const destination = { ...next, forms };
  if (date && forms[formKey(state.recipient, date)]) return destination;
  const form = state.date
    ? { ...emptyOrderForm(state.recipient, date), patient: { ...previous.patient, date } }
    : { ...previous, patient: { ...previous.patient, date } };
  return updateOrder(destination, form);
};

export const changeOrderPatient = (
  state: OrderWorkspace,
  field: PatientDetailsField,
  value: string,
) => {
  if (!state.recipient || field === 'fullName' || field === 'birthDate') return state;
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
  date: recipient ? (state.dates[patientKey(recipient)] ?? '') : '',
});
