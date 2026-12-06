import type { CurrentRecipient } from '../../storage/repositories/current-recipient';
import { formatRecipientAge } from '../transfusion-protocol/recipient-demographics';
import { isStringRecord, useSessionState } from '../workspace-session/use-session-state';
import type { PatientDetailsValues } from './patient-details-form';

export const usePatientDetails = (recipient: CurrentRecipient | null) => {
  const [drafts, setDrafts] = useSessionState(
    'rao:ui:orders:patient-details',
    {} as Record<string, string>,
    isStringRecord,
  );
  const key = String(recipient?.id ?? 'unselected');
  const read = (field: keyof PatientDetailsValues, fallback = '') =>
    drafts[`${key}:${field}`] ?? fallback;

  const values: PatientDetailsValues = {
    medicalRecordNumber: read('medicalRecordNumber', recipient?.profile.medicalRecordNumber),
    fullName: read('fullName', recipient?.fullName),
    diagnosis: read('diagnosis', recipient?.profile.diagnosis),
    date: read('date'),
    stayDay: read('stayDay'),
    age: read('age', formatRecipientAge(recipient?.profile.recipientBirthDate, read('date'))),
    weight: read('weight'),
    allergies: read('allergies'),
  };

  const change = (field: keyof PatientDetailsValues, value: string) =>
    setDrafts((previous) => ({ ...previous, [`${key}:${field}`]: value }));

  return { values, change };
};
