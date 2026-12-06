import Modal from '../modal/modal';
import { orderGroupTitles } from './order-group-titles';
import { PatientDetailsForm, type PatientDetailsValues } from './patient-details-form';

type Props = {
  group: keyof typeof orderGroupTitles;
  values: PatientDetailsValues;
  onChange: (field: keyof PatientDetailsValues, value: string) => void;
  onClose: () => void;
};

export const OrderGroupModal = ({ group, values, onChange, onClose }: Props) => (
  <Modal title={orderGroupTitles[group]} onClose={onClose}>
    {group === 'patientDetails' && <PatientDetailsForm values={values} onChange={onChange} />}
  </Modal>
);
