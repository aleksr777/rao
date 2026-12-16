import type { CurrentRecipient } from '../../storage/repositories/current-recipient';

export const orderPatientProfile = (recipient: CurrentRecipient | null) => ({
  medicalRecordNumber: recipient?.profile.medicalRecordNumber ?? '',
  fullName: recipient?.fullName ?? '',
  birthDate: recipient?.profile.recipientBirthDate ?? '',
  diagnosis: recipient?.profile.diagnosis ?? '',
});
