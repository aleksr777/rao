import { isOrderGroup } from './order-group-titles';
import { InvestigationModal } from './investigation-modal';
import { OrderGroupModal } from './order-group-modal';
import { PrescriptionModal } from './prescription-modal';
import { ControlledMedicationModal } from './controlled-medication-modal';
import { getPrescriptionRow } from './prescription-model';
import { getControlledMedicationRow } from './controlled-medication-model';
import type { OrderPatientActions } from './order-patient-summary';
import type { orderWorkspaceEditors } from './order-workspace-editors';

type Props = ReturnType<typeof orderWorkspaceEditors> &
  OrderPatientActions & {
    group: string | null;
    onClose: () => void;
  };

export const OrderEditor = ({
  group,
  patient,
  notes,
  prescriptions,
  controlled,
  investigations,
  onClose,
  ...patientActions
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
      notes={notes}
      onChange={patient.change}
      {...patientActions}
      onClose={onClose}
    />
  ) : null;
};
