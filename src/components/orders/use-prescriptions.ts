import type { CurrentRecipient } from '../../storage/repositories/current-recipient';
import { useSessionState } from '../workspace-session/use-session-state';
import {
  emptyPrescription,
  isPrescriptionDrafts,
  PRESCRIPTION_ROW_COUNT,
  type Prescription,
} from './prescription-model';

const emptyDrafts: Record<string, Prescription> = {};

export const usePrescriptions = (recipient: CurrentRecipient | null, date: string) => {
  const [drafts, setDrafts] = useSessionState(
    'rao:ui:orders:prescriptions',
    emptyDrafts,
    isPrescriptionDrafts,
  );
  const key = (row: number) => JSON.stringify([recipient?.id ?? null, date, row]);
  const values = Array.from(
    { length: PRESCRIPTION_ROW_COUNT },
    (_, row) => drafts[key(row)] ?? emptyPrescription,
  );
  const change = (row: number, patch: Partial<Prescription>) =>
    setDrafts((previous) => ({
      ...previous,
      [key(row)]: { ...(previous[key(row)] ?? emptyPrescription), ...patch },
    }));

  return { values, change };
};
