import { isOrderGroup } from './order-group-titles';
import { InvestigationModal } from './investigation-modal';
import { OrderGroupModal } from './order-group-modal';
import { PrescriptionModal } from './prescription-modal';
import { ControlledMedicationModal } from './controlled-medication-modal';
import { getPrescriptionRow } from './prescription-model';
import { getControlledMedicationRow } from './controlled-medication-model';
import type { usePatientDetails } from './use-patient-details';
import type { usePrescriptions } from './use-prescriptions';
import type { useInvestigations } from './use-investigations';
import type { useControlledMedications } from './use-controlled-medications';

type Props = {
  group: string | null;
  patient: ReturnType<typeof usePatientDetails>;
  prescriptions: ReturnType<typeof usePrescriptions>;
  controlled: ReturnType<typeof useControlledMedications>;
  investigations: ReturnType<typeof useInvestigations>;
  onClose: () => void;
};

export const OrderEditor = ({
  group,
  patient,
  prescriptions,
  controlled,
  investigations,
  onClose,
}: Props) => {
  if (group === 'investigations')
    return (
      <InvestigationModal
        values={investigations.values}
        onChange={investigations.change}
        onClose={onClose}
      />
    );
  const row = getPrescriptionRow(group);
  if (row !== null)
    return (
      <PrescriptionModal
        key={row}
        row={row}
        value={prescriptions.values[row]}
        onChange={(patch) => prescriptions.change(row, patch)}
        onClose={onClose}
      />
    );

  const controlledRow = getControlledMedicationRow(group);
  if (controlledRow !== null)
    return (
      <ControlledMedicationModal
        key={controlledRow}
        row={controlledRow}
        value={controlled.values[controlledRow]}
        onChange={(patch) => controlled.change(controlledRow, patch)}
        onClose={onClose}
      />
    );

  return isOrderGroup(group) ? (
    <OrderGroupModal
      group={group}
      values={patient.values}
      onChange={patient.change}
      onClose={onClose}
    />
  ) : null;
};
