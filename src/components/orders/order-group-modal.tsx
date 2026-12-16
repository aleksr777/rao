import Modal from '../modal/modal';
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
  onChange: (field: PatientDetailsField, value: string) => void;
  onClose: () => void;
};

export const OrderGroupModal = ({ group, values, onChange, onClose, ...actions }: Props) => {
  const isPatientGroup = group === 'patientDetails' || group === 'medicationPatient';
  return (
    <Modal
      title={orderGroupTitles[group]}
      onClose={onClose}
      className={isPatientGroup ? styles.modal : undefined}
    >
      {isPatientGroup && (
        <div className={styles.form}>
          <OrderPatientSummary values={values} {...actions} />
          {actions.recipient && <PatientDetailsForm values={values} onChange={onChange} />}
        </div>
      )}
    </Modal>
  );
};
