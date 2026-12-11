import { orderGroupTitles } from './order-group-titles';

export const CONTROLLED_MEDICATION_ROW_COUNT = 13;
export const controlledMedicationGroupId = (row: number) => `controlledMedications:${row}`;
export const controlledMedicationTitle = (row: number) =>
  `${orderGroupTitles.controlledMedications}: строка ${row + 1}`;

export const getControlledMedicationRow = (group: unknown): number | null => {
  if (group === 'controlledMedications') return 0;
  if (typeof group !== 'string') return null;
  const match = /^controlledMedications:(\d+)$/.exec(group);
  if (!match) return null;
  const row = Number(match[1]);
  return row < CONTROLLED_MEDICATION_ROW_COUNT && controlledMedicationGroupId(row) === group
    ? row
    : null;
};

export const emptyControlledMedication = {
  date: '',
  time: '',
  medication: '',
  route: '',
  prescriber: '',
  administrator: '',
  notes: '',
};

export type ControlledMedication = typeof emptyControlledMedication;

export const isControlledMedicationDrafts = (
  value: unknown,
): value is Record<string, ControlledMedication> =>
  Boolean(value) &&
  typeof value === 'object' &&
  !Array.isArray(value) &&
  Object.values(value as object).every(
    (item) =>
      item &&
      typeof item === 'object' &&
      Object.values(item).every((field) => typeof field === 'string') &&
      Object.keys(emptyControlledMedication).every((key) => typeof item[key] === 'string'),
  );

export const hasControlledMedication = (value: ControlledMedication) =>
  Object.values(value).some((item) => item.trim() !== '');
