import type { CurrentRecipient } from '../../storage/repositories/current-recipient';
import { isStringRecord, useSessionState } from '../workspace-session/use-session-state';
import type { InvestigationValues } from './investigation-model';

const emptyDrafts: InvestigationValues = {};

export const useInvestigations = (recipient: CurrentRecipient | null, date: string) => {
  const [drafts, setDrafts] = useSessionState(
    'rao:ui:orders:investigations',
    emptyDrafts,
    isStringRecord,
  );
  const prefix = JSON.stringify([recipient?.id ?? null, date]) + ':';
  const values = Object.fromEntries(
    Object.entries(drafts)
      .filter(([key]) => key.startsWith(prefix))
      .map(([key, value]) => [key.slice(prefix.length), value]),
  );
  const change = (cell: string, value: string) =>
    setDrafts((previous) => {
      const next = { ...previous };
      const key = prefix + cell;
      if (value) next[key] = value;
      else delete next[key];
      return next;
    });

  return { values, change };
};
