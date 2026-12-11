import { isOrderGroup } from './order-group-titles';
import { getPrescriptionRow } from './prescription-model';
import { getControlledMedicationRow } from './controlled-medication-model';

export const isOrderEditorGroup = (group: unknown) =>
  isOrderGroup(group) ||
  getPrescriptionRow(group) !== null ||
  getControlledMedicationRow(group) !== null;
