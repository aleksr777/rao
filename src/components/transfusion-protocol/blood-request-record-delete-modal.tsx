import { DeleteConfirmationModal } from './delete-confirmation-modal';
import type { BloodRequestRecord } from '../../storage/repositories/recipients';

type Props = {
  record: BloodRequestRecord;
  recipientName: string;
  onClose: () => void;
  onDelete: () => Promise<void>;
};

const recordTitle = (record: BloodRequestRecord) =>
  record.kind === 'individual-selection-direction'
    ? 'направление на индивидуальный подбор'
    : 'заявка в трансфузиологический кабинет';

export const BloodRequestRecordDeleteModal = ({
  record,
  recipientName,
  onClose,
  onDelete,
}: Props) => {
  return (
    <DeleteConfirmationModal
      title="Удалить сохранённый бланк?"
      onClose={onClose}
      onDelete={onDelete}
    >
      Будет удалён бланк «{recordTitle(record)}» пациента <strong>{recipientName}</strong>.
    </DeleteConfirmationModal>
  );
};
