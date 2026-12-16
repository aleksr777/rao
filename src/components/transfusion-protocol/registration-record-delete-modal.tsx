import { DeleteConfirmationModal } from './delete-confirmation-modal';
import type { RegistrationRecord } from '../../storage/repositories/recipients';

type Props = {
  record: RegistrationRecord;
  recipientName: string;
  onClose: () => void;
  onDelete: () => Promise<void>;
};

const formatUpdated = (value: number) =>
  new Intl.DateTimeFormat('ru-RU', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date(value));

export const RegistrationRecordDeleteModal = ({
  record,
  recipientName,
  onClose,
  onDelete,
}: Props) => {
  return (
    <DeleteConfirmationModal
      title="Удалить лист регистрации?"
      onClose={onClose}
      onDelete={onDelete}
    >
      Будет удалён лист регистрации пациента <strong>{recipientName}</strong>.
      <br />
      Последнее изменение: <strong>{formatUpdated(record.updatedAt)}</strong>.
    </DeleteConfirmationModal>
  );
};
