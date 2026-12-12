import { DeleteConfirmationModal } from './delete-confirmation-modal';
import type { ProtocolRecord } from '../../storage/repositories/recipients';
import { formatDate } from './protocol-types';

type Props = {
  record: ProtocolRecord;
  recipientName: string;
  onClose: () => void;
  onDelete: () => Promise<void>;
};

export const ProtocolRecordDeleteModal = ({ record, recipientName, onClose, onDelete }: Props) => {
  return (
    <DeleteConfirmationModal
      title="Удалить сохранённый бланк?"
      onClose={onClose}
      onDelete={onDelete}
    >
      Будет удалён бланк пациента <strong>{recipientName}</strong>.
      <br />
      Дата трансфузии:{' '}
      <strong>{formatDate(record.values.transfusionDate) || 'дата не указана'}</strong>.
    </DeleteConfirmationModal>
  );
};
