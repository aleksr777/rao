import Modal from '../modal/modal';
import { InvestigationTable } from './investigation-table';
import {
  investigationTables,
  type InvestigationChange,
  type InvestigationValues,
} from './investigation-model';
import styles from './investigation-modal.module.css';

type Props = {
  values: InvestigationValues;
  onChange: InvestigationChange;
  onClose: () => void;
};

export const InvestigationModal = ({ values, onChange, onClose }: Props) => (
  <Modal title="Назначение исследований" className={styles.modal} onClose={onClose}>
    <div className={styles.tables}>
      {investigationTables.map((table) => (
        <section key={table.id} className={styles.section}>
          <h3>{table.title}</h3>
          <div className={styles.scroll}>
            <InvestigationTable {...table} values={values} onChange={onChange} />
          </div>
        </section>
      ))}
    </div>
  </Modal>
);
