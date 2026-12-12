import { FormCheckbox } from '../form-input/form-input';
import { useEffect, useMemo, useState } from 'react';
import { listProtocolRecords, type ProtocolRecord } from '../../storage/repositories/recipients';
import { compareProtocolRecords } from '../saved-document/archive-record-date-time';
import Modal from '../modal/modal';
import { useRegistrationTableSelection } from './use-registration-table-selection';
import { LoadingIndicator } from '../loading-indicator/loading-indicator';
import { TransfusionRecordSummary } from '../transfusion-record-summary/transfusion-record-summary';
import {
  buildRegistrationTransfusionRow,
  parseRegistrationTransfusionRows,
  serializeRegistrationTransfusionRows,
  REGISTRATION_TRANSFUSION_ROWS_FIELD,
} from './registration-transfusion-table';
import styles from './registration-transfusions-modal.module.css';
import type { ProtocolValues } from '../transfusion-protocol/protocol-types';
const MAX_ROWS = 14;
type Props = {
  recipientId: number | null;
  values: ProtocolValues;
  onApply: (values: ProtocolValues) => void;
  onClose: () => void;
};
export const RegistrationTransfusionsModal = ({ recipientId, values, onApply, onClose }: Props) => {
  const initialRows = useMemo(() => parseRegistrationTransfusionRows(values), [values]);
  const [records, setRecords] = useState<ProtocolRecord[]>([]);
  const { selectedIds, setSelectedIds, close } = useRegistrationTableSelection(
    recipientId,
    initialRows,
    onClose,
  );
  const [loading, setLoading] = useState(Boolean(recipientId));
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    if (!recipientId) {
      setRecords([]);
      setLoading(false);
      return undefined;
    }

    let active = true;
    setLoading(true);
    setLoadFailed(false);

    void listProtocolRecords(recipientId)
      .then((items) => {
        if (!active) return;
        setRecords([...items].sort(compareProtocolRecords));
      })
      .catch((error: unknown) => {
        console.error('Не удалось загрузить протоколы трансфузий:', error);
        if (active) {
          setRecords([]);
          setLoadFailed(true);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [recipientId]);

  const toggleRecord = (recordId: number) => {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (next.has(recordId)) {
        next.delete(recordId);
      } else if (next.size < MAX_ROWS) {
        next.add(recordId);
      }
      return next;
    });
  };

  const apply = () => {
    if (selectedIds.size === 0) return;
    const selectedRecords = records.filter(({ id }) => selectedIds.has(id));

    const selectedRecordIds = new Set(selectedRecords.map(({ id }) => id));
    const preservedRows = initialRows.filter(
      ({ protocolId }) => selectedIds.has(protocolId) && !selectedRecordIds.has(protocolId),
    );
    const rows = [...preservedRows, ...selectedRecords.map(buildRegistrationTransfusionRow)].slice(
      0,
      MAX_ROWS,
    );

    onApply({
      [REGISTRATION_TRANSFUSION_ROWS_FIELD]: serializeRegistrationTransfusionRows(rows),
    });
    close();
  };

  const emptyText = loadFailed
    ? 'Не удалось загрузить сохранённые протоколы.'
    : 'Сохранённых протоколов трансфузий нет.';
  const canSelect = Boolean(recipientId) && !loading && records.length > 0;

  return (
    <Modal
      title="Трансфузии для листа регистрации"
      onClose={close}
      onDone={canSelect ? apply : undefined}
      doneDisabled={canSelect && selectedIds.size === 0}
      showCancel={canSelect}
      className={styles.modal}
    >
      <div className={styles.root}>
        {!recipientId ? (
          <div className={styles.empty}>Сначала выберите текущего пациента.</div>
        ) : (
          <>
            {canSelect && (
              <div className={styles.summary}>
                Выберите протоколы для внесения в таблицу. Выбрано: {selectedIds.size} из {MAX_ROWS}
              </div>
            )}

            <div className={styles.list}>
              {loading ? (
                <LoadingIndicator label="Загрузка протоколов" compact className={styles.empty} />
              ) : records.length === 0 ? (
                <div className={styles.empty}>{emptyText}</div>
              ) : (
                records.map((record) => {
                  const checked = selectedIds.has(record.id);
                  const disabled = !checked && selectedIds.size >= MAX_ROWS;

                  return (
                    <label
                      key={record.id}
                      className={[
                        styles.item,
                        checked ? styles.itemSelected : '',
                        disabled ? styles.itemDisabled : '',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                    >
                      <FormCheckbox
                        checked={checked}
                        disabled={disabled}
                        onChange={() => toggleRecord(record.id)}
                      />
                      <TransfusionRecordSummary values={record.values} />
                    </label>
                  );
                })
              )}
            </div>
          </>
        )}
      </div>
    </Modal>
  );
};
