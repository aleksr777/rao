import { useId, type PropsWithChildren } from 'react';
import { AnimatedReveal } from '../animated-reveal/animated-reveal';
import type { RecipientRecord } from '../../storage/repositories/recipients';
import styles from './recipient-database.module.css';

export type RecordCategory =
  | 'orders'
  | 'protocols'
  | 'registrations'
  | 'individual-selection-directions'
  | 'component-requests';

export type ArchiveSection = 'ward' | 'transfusion';

const CategorySection = ({
  label,
  expanded,
  onToggle,
  children,
}: PropsWithChildren<{ label: string; expanded: boolean; onToggle: () => void }>) => {
  const id = useId();
  return (
    <section aria-labelledby={`${id}-heading`}>
      <button
        id={`${id}-heading`}
        type="button"
        className={styles.sectionToggle}
        aria-expanded={expanded}
        aria-controls={id}
        onClick={onToggle}
      >
        {label}
        <span className={styles.sectionChevron} aria-hidden="true" />
      </button>
      <AnimatedReveal id={id} open={expanded}>
        {children}
      </AnimatedReveal>
    </section>
  );
};

export const RecipientHistoryCategories = ({
  recipient,
  onSelect,
  expanded,
  onToggle,
}: {
  recipient: RecipientRecord;
  expanded: ArchiveSection | null;
  onToggle: (section: ArchiveSection) => void;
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
      <CategorySection
        label="Реанимация"
        expanded={expanded === 'ward'}
        onToggle={() => onToggle('ward')}
      >
        <div className={styles.categories}>
          <button type="button" className={styles.categoryButton} disabled>
            <span className={styles.categoryTitle}>Дневники</span>
            <span className={styles.categoryMeta}>Сохранение пока недоступно</span>
          </button>
          <button
            type="button"
            className={styles.categoryButton}
            onClick={() => onSelect('orders')}
          >
            <span className={styles.categoryTitle}>Назначения</span>
            <span className={styles.categoryMeta}>Сохранено: {recipient.orderCount ?? 0}</span>
          </button>
        </div>
      </CategorySection>
      <CategorySection
        label="Трансфузия"
        expanded={expanded === 'transfusion'}
        onToggle={() => onToggle('transfusion')}
      >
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
      </CategorySection>
    </div>
  );
};
