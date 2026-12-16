import Modal from '../modal/modal';
import { FormTextarea } from '../form-input/form-input';
import ui from '../../styles/ui';
import type { orderWorkspaceEditors } from './order-workspace-editors';
import { orderGroupTitles } from './order-group-titles';
import {
  PatientDetailsForm,
  type PatientDetailsField,
  type PatientDetailsValues,
} from './patient-details-form';
import { OrderPatientSummary, type OrderPatientActions } from './order-patient-summary';
import styles from './patient-details-form.module.css';

type Props = OrderPatientActions & {
  group: keyof typeof orderGroupTitles;
  values: PatientDetailsValues;
  notes: ReturnType<typeof orderWorkspaceEditors>['notes'];
  onChange: (field: PatientDetailsField, value: string) => void;
  onClose: () => void;
};

export const OrderGroupModal = ({ group, values, notes, onChange, onClose, ...actions }: Props) => {
  const isPatientGroup = group === 'patientDetails' || group === 'medicationPatient';
  return (
    <Modal
      title={orderGroupTitles[group]}
      onClose={onClose}
      className={isPatientGroup ? styles.modal : undefined}
    >
      {(group === 'nutrition' || group === 'respiratorySupport') && (
        <label className={ui.stack}>
          <span className={ui.fieldLabel}>{orderGroupTitles[group]}</span>
          <FormTextarea
            name={group}
            rows={4}
            value={notes.values[group]}
            onChange={(event) => notes.change(group, event.target.value)}
          />
        </label>
      )}
      {isPatientGroup && (
        <div className={styles.form}>
          <OrderPatientSummary values={values} {...actions} />
          {actions.recipient && <PatientDetailsForm values={values} onChange={onChange} />}
        </div>
      )}
    </Modal>
  );
};
