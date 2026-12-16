import type { OrderRecord } from '../../storage/sqlite/order-record-list';
import Modal from '../modal/modal';
import { GroupedPaper } from '../grouped-paper/grouped-paper';
import { layouts } from '../form-layouts';
import { formatDateInput } from '../form-input/temporal-value';
import { calculatedPatient } from './order-workspace-model';
import styles from './order-archive-preview.module.css';

export const OrderArchivePreview = ({
  record,
  onClose,
}: {
  record: OrderRecord;
  onClose: () => void;
}) => {
  const { patient, prescriptions, controlled, investigations } = record.form;
  const { pages } = layouts(calculatedPatient(patient), prescriptions, {
    controlled,
    investigations,
    notes: { nutrition: record.form.nutrition, respiratorySupport: record.form.respiratorySupport },
  }).orders;

  return (
    <Modal
      title={`Назначения на ${formatDateInput(patient.date)}`}
      onClose={onClose}
      className={styles.modal}
    >
      <div className={styles.scroll}>
        <GroupedPaper className={styles.pages} readOnly>
          {pages.map((content, index) => (
            <section key={index} className="orders-paper" aria-label={`Страница ${index + 1}`}>
              {content}
            </section>
          ))}
        </GroupedPaper>
      </div>
    </Modal>
  );
};
