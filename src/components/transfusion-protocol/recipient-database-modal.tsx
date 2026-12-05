import { SavedDocumentScope } from '../saved-document/saved-document-scope';
import { useEffect, useState } from 'react';
import { readCurrentRecipient } from '../../storage/repositories/current-recipient';
import { runRecipientOperation } from '../../storage/repositories/recipient-operation-queue';
import {
  clearDeletedRecipientFromCurrentForms,
  disconnectCurrentRecipientFromCurrentForms,
} from '../../storage/repositories/recipient-deletion';
import {
  createRecipient,
  findRecipientsByName,
  getRecipientById,
  removeRecipient,
  searchRecipients,
  updateRecipient,
  type RecipientRecord,
} from '../../storage/repositories/recipients';
import Modal from '../modal/modal';
import { RecipientDatabaseDialogs } from './recipient-database-dialogs';
import { RecipientHistoryPanel } from './recipient-history-panel';
import { RecipientListPanel } from './recipient-list-panel';
import type { ProtocolValues } from './protocol-types';
import styles from './recipient-database.module.css';
import { readSessionState } from '../workspace-session/use-session-state';
import { useRecipientDatabaseSession } from './use-recipient-database-session';

type Props = {
  onClose: () => void;
  onUseRecipient?: (recipient: RecipientRecord) => boolean | Promise<boolean>;
  onRecipientDeleted?: (recipientId: number) => void | Promise<void>;
  onRecipientDisconnected?: (recipientId: number) => void | Promise<void>;
  initialRecipientId?: number | null;
  initialRecipientName?: string;
};

const RecipientDatabaseContent = ({
  onClose,
  onUseRecipient,
  onRecipientDeleted,
  onRecipientDisconnected,
  initialRecipientId = null,
  initialRecipientName = '',
}: Props) => {
  const {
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
  } = useRecipientDatabaseSession({
    initialRecipientId,
    initialRecipientName,
    onClose,
  });
  const [initializingRecipient, setInitializingRecipient] = useState(
    Boolean(initialRecipient.id || initialRecipient.name),
  );
  const [recipients, setRecipients] = useState<RecipientRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentRecipientId, setCurrentRecipientId] = useState<number | null>(
    () => readCurrentRecipient()?.id ?? null,
  );

  useEffect(() => {
    if (!initialRecipient.id && !initialRecipient.name) {
      setInitializingRecipient(false);
      return undefined;
    }

    let active = true;
    setLoading(true);

    const loadInitialRecipient = async () => {
      if (initialRecipient.id) {
        const recipient = await getRecipientById(initialRecipient.id);
        return { recipient, items: [recipient] };
      }

      const matches = await findRecipientsByName(initialRecipient.name);
      return {
        recipient: matches.length === 1 ? matches[0] : null,
        items: matches,
      };
    };

    void loadInitialRecipient()
      .then(({ recipient, items }) => {
        if (!active) return;
        setRecipients(items);
        setSelected(recipient);
        setQuery(
          readSessionState(queryKey, '', (value): value is string => typeof value === 'string'),
        );
      })
      .catch((error: unknown) => console.error('Не удалось открыть текущего реципиента:', error))
      .finally(() => {
        if (!active) return;
        setInitializingRecipient(false);
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [initialRecipient.id, initialRecipient.name, queryKey, setQuery, setSelected]);

  useEffect(() => {
    if (initializingRecipient) return undefined;

    let active = true;
    const timer = window.setTimeout(() => {
      setLoading(true);
      void searchRecipients(query)
        .then((items) => {
          if (!active) return;
          setRecipients(items);
          setSelected((current) => {
            const currentMatch = current ? items.find(({ id }) => id === current.id) : undefined;
            if (currentMatch) return currentMatch;

            const initialMatch = initialRecipient.id
              ? items.find(({ id }) => id === initialRecipient.id)
              : undefined;
            if (initialMatch) return initialMatch;

            if (!initialRecipient.id && initialRecipient.name) {
              const normalizedInitialName = initialRecipient.name
                .trim()
                .replace(/\s+/g, ' ')
                .toLocaleLowerCase('ru-RU');
              const exactMatches = items.filter(
                ({ fullName }) =>
                  fullName.trim().replace(/\s+/g, ' ').toLocaleLowerCase('ru-RU') ===
                  normalizedInitialName,
              );
              if (exactMatches.length === 1) return exactMatches[0];
            }

            return null;
          });
        })
        .catch((error: unknown) => console.error('Не удалось найти реципиентов:', error))
        .finally(() => active && setLoading(false));
    }, 120);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [initialRecipient.id, initialRecipient.name, initializingRecipient, query, setSelected]);
  const addRecipient = async (fullName: string, values: ProtocolValues) => {
    const created = await createRecipient(fullName, values);
    setRecipients((current) =>
      [...current, created].sort((left, right) =>
        left.fullName.localeCompare(right.fullName, 'ru'),
      ),
    );
    setSelected(created);
    setQuery('');
    if (onUseRecipient) {
      const accepted = await onUseRecipient(created);
      if (accepted !== false) {
        setCurrentRecipientId(created.id);
      }
    }
  };
  const saveRecipient = async (recipient: RecipientRecord, values: ProtocolValues) => {
    const updated = await runRecipientOperation(() => updateRecipient(recipient.id, values));
    setRecipients((current) => current.map((item) => (item.id === updated.id ? updated : item)));
    setSelected(updated);

    if (readCurrentRecipient()?.id === updated.id && onUseRecipient) {
      await onUseRecipient(updated);
      setCurrentRecipientId(updated.id);
    }
  };

  const deleteRecipient = async (recipient: RecipientRecord) => {
    await removeRecipient(recipient.id);
    await clearDeletedRecipientFromCurrentForms(recipient.id);
    await onRecipientDeleted?.(recipient.id);

    setRecipients((current) => current.filter(({ id }) => id !== recipient.id));
    setSelected(null);
  };

  const disconnectRecipient = async (recipient: RecipientRecord) => {
    const result = await disconnectCurrentRecipientFromCurrentForms(recipient.id);
    if (!result.disconnected) return;

    setCurrentRecipientId(null);
    await onRecipientDisconnected?.(recipient.id);
  };

  return (
    <Modal title="Реципиенты" onClose={close} className={styles.modal}>
      <div className={styles.body}>
        <RecipientListPanel
          query={query}
          loading={loading}
          recipients={recipients}
          selected={selected}
          currentRecipientId={currentRecipientId}
          onDisconnectRecipient={disconnectRecipient}
          onUseRecipient={
            onUseRecipient
              ? async (recipient) => {
                  const accepted = await onUseRecipient(recipient);
                  if (accepted !== false) setCurrentRecipientId(recipient.id);
                  return accepted;
                }
              : undefined
          }
          onQueryChange={setQuery}
          onSelect={setSelected}
          onCreate={() => setCreating(true)}
        />
        <RecipientHistoryPanel recipient={selected} onEdit={setEditing} onDelete={setDeleting} />
      </div>
      <RecipientDatabaseDialogs
        creating={creating}
        editing={editing}
        deleting={deleting}
        onCloseCreate={() => setCreating(false)}
        onCloseEdit={() => setEditing(null)}
        onCloseDelete={() => setDeleting(null)}
        onCreate={addRecipient}
        onExisting={openExistingRecipient}
        onSave={saveRecipient}
        onDelete={deleteRecipient}
      />
    </Modal>
  );
};

export const RecipientDatabaseModal = (props: Props) => (
  <SavedDocumentScope value={false}>
    <RecipientDatabaseContent {...props} />
  </SavedDocumentScope>
);
