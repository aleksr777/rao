import { AnimatedMessage } from '../animated-reveal/animated-message';
import { useState, type PropsWithChildren } from 'react';
import Modal from '../modal/modal';
import styles from './recipient-delete-modal.module.css';

type Props = PropsWithChildren<{
  title: string;
  errorMessage?: string;
  onClose: () => void;
  onDelete: () => Promise<void>;
}>;

export const DeleteConfirmationModal = ({
  title,
  children,
  errorMessage = 'Не удалось удалить сохранённый бланк.',
  onClose,
  onDelete,
}: Props) => {
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(false);

  const remove = async () => {
    setError('');
    setDeleting(true);
    try {
      await onDelete();
      onClose();
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : errorMessage);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Modal
      title={title}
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
      <div className={styles.text}>{children}</div>
      <div className={styles.warning}>Отменить это действие после удаления будет нельзя.</div>
      <AnimatedMessage message={error} className={styles.error} role="alert" />
    </Modal>
  );
};
