import Modal from '../modal/modal';
import { rememberSavedOption } from '../../storage/repositories/saved-options';
import { orderGroupTitles } from './order-group-titles';
import {
  PATIENT_NAME_OPTIONS,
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

export const OrderGroupModal = ({ group, values, onChange, onClose }: Props) => {
  const close = () => {
    if (group === 'patientDetails' && values.fullName.trim()) {
      void rememberSavedOption(PATIENT_NAME_OPTIONS, values.fullName.trim()).catch((error) =>
        console.error('Не удалось сохранить имя пациента в список:', error),
      );
    }
    onClose();
  };

  return (
    <Modal
      title={orderGroupTitles[group]}
      onClose={close}
      className={group === 'patientDetails' ? styles.modal : undefined}
    >
      {group === 'patientDetails' && <PatientDetailsForm values={values} onChange={onChange} />}
    </Modal>
  );
};
