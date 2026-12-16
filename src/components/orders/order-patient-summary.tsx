import type { CurrentRecipient } from '../../storage/repositories/current-recipient';
import type { RecipientRecord } from '../../storage/repositories/recipients';
import { PatientDetailsSummary } from '../transfusion-protocol/patient-details-summary';
import type { PatientDetailsValues } from './patient-details-form';

export type OrderPatientActions = {
  recipient: CurrentRecipient | null;
  onOpenRecipients: () => void;
  onSelectRecipient: (recipient: RecipientRecord) => Promise<boolean>;
  onRecipientDisconnected: (id: number) => void;
};

export const OrderPatientSummary = ({
  values,
  recipient,
  onOpenRecipients,
  onSelectRecipient,
  onRecipientDisconnected,
}: OrderPatientActions & { values: PatientDetailsValues }) => (
  <PatientDetailsSummary
    values={{
      ...recipient?.profile,
      recipientId: recipient ? String(recipient.id) : '',
      recipientName: values.fullName,
      recipientBirthDate: values.birthDate,
      medicalRecordNumber: values.medicalRecordNumber,
      diagnosis: values.diagnosis,
    }}
    savedDocument={false}
    archivedAge=""
    ageReferenceDate={values.date || undefined}
    onOpenRecipients={onOpenRecipients}
    onSelectRecipient={onSelectRecipient}
    onRecipientDisconnected={onRecipientDisconnected}
  />
);
