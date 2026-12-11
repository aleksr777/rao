import type { CurrentRecipient } from '../../storage/repositories/current-recipient';
import { formatRecipientAge } from '../transfusion-protocol/recipient-demographics';
import { isStringRecord, useSessionState } from '../workspace-session/use-session-state';
import type { PatientDetailsField, PatientDetailsValues } from './patient-details-form';
import { calculateStayDay } from './stay-day';
import type { AllergyStatus } from './allergies';

export const usePatientDetails = (recipient: CurrentRecipient | null) => {
  const [drafts, setDrafts] = useSessionState(
    'rao:ui:orders:patient-details',
    {} as Record<string, string>,
    isStringRecord,
  );
  const key = String(recipient?.id ?? 'unselected');
  const read = (field: PatientDetailsField, fallback = '') => drafts[`${key}:${field}`] ?? fallback;
  const savedAllergyStatus = read('allergiesStatus', read('allergies').trim() ? 'detected' : '');
  const allergiesStatus: AllergyStatus =
    savedAllergyStatus === 'none' || savedAllergyStatus === 'detected' ? savedAllergyStatus : '';

  const values: PatientDetailsValues = {
    medicalRecordNumber: read('medicalRecordNumber', recipient?.profile.medicalRecordNumber),
    admissionDate: read('admissionDate'),
    fullName: read('fullName', recipient?.fullName),
    birthDate: read('birthDate', recipient?.profile.recipientBirthDate),
    diagnosis: read('diagnosis', recipient?.profile.diagnosis),
    date: read('date'),
    stayDay: calculateStayDay(read('admissionDate'), read('date')),
    age: formatRecipientAge(read('birthDate', recipient?.profile.recipientBirthDate), read('date')),
    weight: read('weight'),
    allergies: read('allergies'),
    allergiesStatus,
  };

  const change = (field: PatientDetailsField, value: string) =>
    setDrafts((previous) => ({ ...previous, [`${key}:${field}`]: value }));

  return { values, change };
};
