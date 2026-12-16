import type { RecipientRecord } from '../../storage/repositories/recipients';
import styles from './recipient-database.module.css';

export type RecordCategory =
  | 'orders'
  | 'protocols'
  | 'registrations'
  | 'individual-selection-directions'
  | 'component-requests';

export const RecipientHistoryCategories = ({
  recipient,
  onSelect,
}: {
  recipient: RecipientRecord;
  onSelect: (category: RecordCategory) => void;
}) => {
  const transfusionCategories = [
    { id: 'protocols', title: 'Протоколы трансфузии', count: recipient.protocolCount },
    {
      id: 'registrations',
      title: 'Листы регистрации трансфузий',
      count: recipient.registrationCount,
    },
    {
      id: 'individual-selection-directions',
      title: 'Направления на индивидуальный подбор',
      count: recipient.individualSelectionDirectionCount,
    },
    {
      id: 'component-requests',
      title: 'Заявки в трансфузиологический кабинет',
      count: recipient.componentRequestCount,
    },
  ] as const;

  return (
    <div className={styles.categorySections} aria-label="Категории бланков">
      <section aria-labelledby="ward-archive-heading">
        <h4 id="ward-archive-heading" className={styles.sectionHeading}>
          Реанимация
        </h4>
        <div className={styles.categories}>
          <button type="button" className={styles.categoryButton} disabled>
            <span className={styles.categoryTitle}>Дневники</span>
            <span className={styles.categoryMeta}>Сохранение пока недоступно</span>
          </button>
          <button type="button" className={styles.categoryButton} onClick={() => onSelect('orders')}>
            <span className={styles.categoryTitle}>Назначения</span>
            <span className={styles.categoryMeta}>Сохранено: {recipient.orderCount ?? 0}</span>
          </button>
        </div>
      </section>
      <section aria-labelledby="transfusion-archive-heading">
        <h4 id="transfusion-archive-heading" className={styles.sectionHeading}>
          Трансфузия
        </h4>
        <div className={styles.categories}>
          {transfusionCategories.map(({ id, title, count }) => (
            <button
              key={id}
              type="button"
              className={styles.categoryButton}
              onClick={() => onSelect(id)}
            >
              <span className={styles.categoryTitle}>{title}</span>
              <span className={styles.categoryMeta}>Сохранено: {count}</span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
