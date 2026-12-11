import { useEffect, useRef, useState } from 'react';
import { database } from '../../storage/sqlite/database-client';
import {
  adoptCurrentRecipientFromValues,
  readCurrentRecipient,
  type CurrentRecipient,
} from '../../storage/repositories/current-recipient';
import { readSessionState } from '../workspace-session/use-session-state';
import { readLegacyOrderWorkspace } from './legacy-order-workspace';
import { isOrderWorkspace } from './order-workspace-validation';
import { activeOrder, canSaveOrder, type OrderWorkspace } from './order-workspace-model';
import { orderWorkspaceEditors } from './order-workspace-editors';
import { forgetOrderRecipient, switchOrderRecipient } from './order-workspace-recipient';

const STORAGE_KEY = 'rao:ui:orders:workspace';
const readCurrent = () =>
  readSessionState<OrderWorkspace | null>(
    STORAGE_KEY,
    null,
    (value): value is OrderWorkspace | null => value === null || isOrderWorkspace(value),
  );
const restoreRecipient = (recipient: CurrentRecipient | null) => {
  if (recipient)
    adoptCurrentRecipientFromValues({
      ...recipient.profile,
      recipientId: String(recipient.id),
      recipientName: recipient.fullName,
    });
};

export const useOrderWorkspace = (enabled: boolean) => {
  const [cached] = useState(readCurrent);
  const [state, setState] = useState(
    () => cached ?? readLegacyOrderWorkspace(readCurrentRecipient()),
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
        if (isOrderWorkspace(stored)) {
          setState(stored);
          restoreRecipient(stored.recipient);
        }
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
    if (!enabled || !ready) return;
    try {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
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
