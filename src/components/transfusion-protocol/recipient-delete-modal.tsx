import { AnimatedMessage } from '../animated-reveal/animated-message';
import { useState } from 'react';
import type { RecipientRecord } from '../../storage/repositories/recipients';
import Modal from '../modal/modal';
import styles from './recipient-delete-modal.module.css';

type Props = {
  recipient: RecipientRecord;
  onClose: () => void;
  onDelete: () => Promise<void>;
};

export const RecipientDeleteModal = ({ recipient, onClose, onDelete }: Props) => {
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(false);

  const remove = async () => {
    setError('');
    setDeleting(true);
    try {
      await onDelete();
      onClose();
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : 'Не удалось удалить пациента.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Modal
      title="Удалить пациента?"
      onClose={onClose}
      className={styles.modal}
      dismissible={!deleting}
      showCancel
      footerAction={
        <button type="button" className={styles.danger} onClick={() => void remove()}>
          Удалить
        </button>
      }
    >
      <div className={styles.text}>
        Будут удалены данные <strong>{recipient.fullName}</strong>.
      </div>
      <div className={styles.warning}>Отменить это действие после удаления будет нельзя.</div>
      <AnimatedMessage message={error} className={styles.error} role="alert" />
    </Modal>
  );
};
