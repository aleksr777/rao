import type { RecipientRecord } from '../../storage/repositories/recipients';
import { readCurrentRecipient } from '../../storage/repositories/current-recipient';
import { readSessionState } from '../workspace-session/use-session-state';

export const initialRegistryRecipient = ({
  initialRecipientId,
  initialRecipientName,
  selectedKey,
}: {
  initialRecipientId: number | null;
  initialRecipientName: string;
  selectedKey: string;
}) => {
  const currentRecipient = readCurrentRecipient();
  const requestedId =
    readSessionState(selectedKey, null, isRecipientRecord)?.id ?? initialRecipientId;
  const id =
    typeof requestedId === 'number' && requestedId > 0
      ? requestedId
      : (currentRecipient?.id ?? null);
  const name =
    initialRecipientName.trim() || (currentRecipient?.id === id ? currentRecipient.fullName : '');
  return { id, name };
};

export const isRecipientRecord = (value: unknown): value is RecipientRecord | null => {
  if (value === null) return true;
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const record = value as Partial<RecipientRecord>;
  return (
    typeof record.id === 'number' &&
    typeof record.fullName === 'string' &&
    Boolean(record.profile) &&
    typeof record.profile === 'object'
  );
};
