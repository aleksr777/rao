import { useEffect, useState } from 'react';
import { database } from '../../storage/sqlite/database-client';
import type { OrderRecord } from '../../storage/sqlite/order-record-list';
import { formatDateInput } from '../form-input/temporal-value';
import { OrderArchivePreview } from './order-archive-preview';
import styles from '../transfusion-protocol/recipient-database.module.css';

export const OrderArchivePanel = ({ recipientId }: { recipientId: number }) => {
  const [records, setRecords] = useState<OrderRecord[] | null>(null);
  const [error, setError] = useState(false);
  const [preview, setPreview] = useState<OrderRecord | null>(null);

  useEffect(() => {
    let active = true;
    void database.listOrderRecords(recipientId).then(
      (items) => {
        if (active) setRecords(items);
      },
      () => {
        if (active) setError(true);
      },
    );
    return () => {
      active = false;
    };
  }, [recipientId]);

  return (
    <div className={styles.records} role="list" aria-label="Сохранённые назначения">
      {error ? (
        <div role="alert" className={styles.empty}>
          Не удалось загрузить назначения.
        </div>
      ) : records === null ? (
        <div role="status" className={styles.empty}>
          Загружаем назначения…
        </div>
      ) : records.length === 0 ? (
        <div className={styles.empty}>Сохранённых назначений пока нет.</div>
      ) : (
        records.map((record) => (
          <div key={record.id} className={styles.recordCard} role="listitem">
            <div className={styles.recordCardSummary}>
              <strong>Назначения на {formatDateInput(record.form.patient.date)}</strong>
              {record.form.patient.diagnosis && (
                <div className={styles.meta}>{record.form.patient.diagnosis}</div>
              )}
            </div>
            <div className={styles.recordActions}>
              <button type="button" className={styles.open} onClick={() => setPreview(record)}>
                Посмотреть
              </button>
            </div>
          </div>
        ))
      )}
      {preview && <OrderArchivePreview record={preview} onClose={() => setPreview(null)} />}
    </div>
  );
};
