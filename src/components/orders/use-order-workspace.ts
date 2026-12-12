import { useEffect, useRef, useState } from 'react';
import { database } from '../../storage/sqlite/database-client';
import {
  adoptCurrentRecipientFromValues,
  readCurrentRecipient,
  type CurrentRecipient,
} from '../../storage/repositories/current-recipient';
import {
  cacheOrderWorkspace,
  readCachedOrderWorkspace,
} from '../../storage/order-workspace-session';
import { readLegacyOrderWorkspace } from './legacy-order-workspace';
import { isOrderWorkspace } from './order-workspace-validation';
import { activeOrder, canSaveOrder, type OrderWorkspace } from './order-workspace-model';
import { orderWorkspaceEditors } from './order-workspace-editors';
import { forgetOrderRecipient, switchOrderRecipient } from './order-workspace-recipient';

const withCurrentRecipient = (workspace: OrderWorkspace) =>
  switchOrderRecipient(workspace, readCurrentRecipient(workspace.recipient));

export const useOrderWorkspace = (enabled: boolean) => {
  const [cached] = useState(readCachedOrderWorkspace);
  const [state, setState] = useState(() =>
    cached ? withCurrentRecipient(cached) : readLegacyOrderWorkspace(readCurrentRecipient()),
  );
  const supported = typeof Worker !== 'undefined';
  const [ready, setReady] = useState(Boolean(cached) || !supported || !enabled);
  const [error, setError] = useState('');
  const [saveStatus, setSaveStatus] = useState('');
  const [saving, setSaving] = useState(false);
  const writeVersion = useRef(0);

  useEffect(() => {
    if (!enabled || ready) return;
    let active = true;
    void database.loadOrderWorkspace().then(
      (stored) => {
        if (!active) return;
        if (isOrderWorkspace(stored)) setState(withCurrentRecipient(stored));
        setReady(true);
      },
      () => {
        if (!active) return;
        setError(
          'Не удалось восстановить назначения из базы данных. Повторите открытие приложения.',
        );
      },
    );
    return () => {
      active = false;
    };
  }, [enabled, ready]);

  useEffect(() => {
    const recipient = state.recipient;
    if (enabled && ready && recipient && !readCurrentRecipient()) {
      adoptCurrentRecipientFromValues({
        ...recipient.profile,
        recipientId: String(recipient.id),
        recipientName: recipient.fullName,
      });
    }
  }, [enabled, ready, state.recipient]);

  useEffect(() => {
    if (!enabled || !ready) return;
    try {
      cacheOrderWorkspace(state);
    } catch {
      setError('Не удалось сохранить рабочий бланк в сессии.');
    }
    if (!supported) return;
    const version = ++writeVersion.current;
    void database.saveOrderWorkspace(state).then(
      () => {
        if (version === writeVersion.current) setError('');
      },
      () => {
        if (version === writeVersion.current)
          setError('Не удалось автоматически сохранить рабочий бланк в базе данных.');
      },
    );
  }, [enabled, ready, state, supported]);

  const form = activeOrder(state);
  const edit = (transform: (current: OrderWorkspace) => OrderWorkspace) => {
    setSaveStatus('');
    setState(transform);
  };
  const save = async () => {
    if (saving || !canSaveOrder(form, state.recipient)) return;
    setSaving(true);
    setSaveStatus('');
    try {
      await database.saveOrderRecord(state.recipient, form);
      setSaveStatus('Бланк сохранён');
    } catch {
      setSaveStatus('Не удалось сохранить бланк');
    } finally {
      setSaving(false);
    }
  };

  return {
    ready,
    error,
    saving,
    saveStatus,
    canSave: ready && canSaveOrder(form, state.recipient),
    save,
    ...orderWorkspaceEditors(state, edit),
    recipient: state.recipient,
    selectRecipient: (recipient: CurrentRecipient | null) =>
      edit((current) => switchOrderRecipient(current, recipient)),
    forgetRecipient: (id: number) => edit((current) => forgetOrderRecipient(current, id)),
  };
};
