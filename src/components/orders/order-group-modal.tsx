import Modal from '../modal/modal';
import { orderGroupTitles } from './order-group-titles';
import {
  PatientDetailsForm,
  type PatientDetailsField,
  type PatientDetailsValues,
} from './patient-details-form';
import styles from './patient-details-form.module.css';

type Props = {
  group: keyof typeof orderGroupTitles;
  values: PatientDetailsValues;
  onChange: (field: PatientDetailsField, value: string) => void;
  onClose: () => void;
};

export const OrderGroupModal = ({ group, values, onChange, onClose }: Props) => (
  <Modal
    title={orderGroupTitles[group]}
    onClose={onClose}
    className={group === 'patientDetails' ? styles.modal : undefined}
  >
    {group === 'patientDetails' && <PatientDetailsForm values={values} onChange={onChange} />}
  </Modal>
);
