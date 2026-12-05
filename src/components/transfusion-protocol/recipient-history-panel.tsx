import { RecipientActionButton } from './recipient-action-button';
import { formatDate } from './protocol-types';
import type { RecipientRecord } from '../../storage/repositories/recipients';
import { formatRecipientAge } from './recipient-demographics';
import styles from './recipient-database.module.css';

type Props = {
  recipient: RecipientRecord | null;
  onEdit: (recipient: RecipientRecord) => void;
  onDelete: (recipient: RecipientRecord) => void;
};
export const RecipientHistoryPanel = ({ recipient, onEdit, onDelete }: Props) => {
  const demographics = recipient
    ? [
        recipient.profile.recipientBirthDate
          ? `Дата рождения: ${formatDate(recipient.profile.recipientBirthDate)}`
          : '',
        recipient.profile.recipientSex ? `Пол: ${recipient.profile.recipientSex}` : '',
        recipient.profile.recipientBirthDate
          ? `Возраст: ${formatRecipientAge(recipient.profile.recipientBirthDate)}`
          : '',
      ]
        .filter(Boolean)
        .join(' · ')
    : '';
  return (
    <section className={styles.panel}>
      {!recipient ? (
        <div className={styles.empty}>Выберите реципиента слева.</div>
      ) : (
        <>
          <div className={styles.header}>
            <div>
              <h3 className={styles.title}>{recipient.fullName}</h3>
              {demographics && <div className={styles.meta}>{demographics}</div>}
            </div>
            <div className={styles.headerActions}>
              <RecipientActionButton action="edit" compact onClick={() => onEdit(recipient)} />
              <button
                type="button"
                className={styles.dangerAction}
                onClick={() => onDelete(recipient)}
              >
                Удалить
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  );
};
