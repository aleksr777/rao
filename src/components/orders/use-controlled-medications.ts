import type { CurrentRecipient } from '../../storage/repositories/current-recipient';
import { useSessionState } from '../workspace-session/use-session-state';
import {
  CONTROLLED_MEDICATION_ROW_COUNT,
  emptyControlledMedication,
  isControlledMedicationDrafts,
  type ControlledMedication,
} from './controlled-medication-model';

const emptyDrafts: Record<string, ControlledMedication> = {};

export const useControlledMedications = (recipient: CurrentRecipient | null, date: string) => {
  const [drafts, setDrafts] = useSessionState(
    'rao:ui:orders:controlled-medications',
    emptyDrafts,
    isControlledMedicationDrafts,
  );
  const key = (row: number) => JSON.stringify([recipient?.id ?? null, date, row]);
  const values = Array.from(
    { length: CONTROLLED_MEDICATION_ROW_COUNT },
    (_, row) => drafts[key(row)] ?? emptyControlledMedication,
  );
  const change = (row: number, patch: Partial<ControlledMedication>) =>
    setDrafts((previous) => ({
      ...previous,
      [key(row)]: { ...(previous[key(row)] ?? emptyControlledMedication), ...patch },
    }));

  return { values, change };
};
