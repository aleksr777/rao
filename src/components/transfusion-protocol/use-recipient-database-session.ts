import { useState } from 'react';
import type { RecipientRecord } from '../../storage/repositories/recipients';
import { isBoolean, useSessionState } from '../workspace-session/use-session-state';
import { initialRegistryRecipient, isRecipientRecord } from './recipient-session';
export const useRecipientDatabaseSession = ({
  initialRecipientId,
  initialRecipientName,
  onClose,
}: {
  initialRecipientId: number | null;
  initialRecipientName: string;
  onClose: () => void;
}) => {
  const prefix = `rao:ui:registry:${window.location.hash}:`;
  const selectedKey = `${prefix}selected`;
  const queryKey = `${prefix}query`;
  const [initialRecipient] = useState(() =>
    initialRegistryRecipient({
      initialRecipientId,
      initialRecipientName,
      selectedKey,
    }),
  );
  const [query, setQuery] = useSessionState(
    queryKey,
    '',
    (value): value is string => typeof value === 'string',
  );
  const [selected, setSelected] = useSessionState<RecipientRecord | null>(
    selectedKey,
    null,
    isRecipientRecord,
  );
  const [creating, setCreating] = useSessionState(`${prefix}creating`, false, isBoolean);
  const [editing, setEditing] = useSessionState<RecipientRecord | null>(
    `${prefix}editing`,
    null,
    isRecipientRecord,
  );
  const [deleting, setDeleting] = useSessionState<RecipientRecord | null>(
    `${prefix}deleting`,
    null,
    isRecipientRecord,
  );
  const close = () => {
    Object.keys(window.sessionStorage)
      .filter((key) => key.startsWith(prefix))
      .forEach((key) => window.sessionStorage.removeItem(key));
    onClose();
  };
  const openExistingRecipient = (recipient: RecipientRecord) => {
    setQuery('');
    setSelected(recipient);
  };
  return {
    initialRecipient,
    queryKey,
    query,
    setQuery,
    selected,
    setSelected,
    creating,
    setCreating,
    editing,
    setEditing,
    deleting,
    setDeleting,

    close,

    openExistingRecipient,
  };
};
