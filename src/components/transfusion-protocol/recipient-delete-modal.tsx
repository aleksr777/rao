import type { RecipientRecord } from '../../storage/repositories/recipients';
import { DeleteConfirmationModal } from './delete-confirmation-modal';

type Props = {
  recipient: RecipientRecord;
  onClose: () => void;
  onDelete: () => Promise<void>;
};

export const RecipientDeleteModal = ({ recipient, onClose, onDelete }: Props) => (
  <DeleteConfirmationModal
    title="Удалить пациента?"
    errorMessage="Не удалось удалить пациента."
    onClose={onClose}
    onDelete={onDelete}
  >
    Будут удалены карточка пациента <strong>{recipient.fullName}</strong> и все его сохранённые
    бланки.
  </DeleteConfirmationModal>
);
