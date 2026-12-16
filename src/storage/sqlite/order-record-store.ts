import { getDatabase, type SqliteDatabase } from './database';
import { isOrderForm, isOrderWorkspace } from '../../components/orders/order-workspace-validation';
import { forgetOrderRecipient } from '../../components/orders/order-workspace-recipient';
import {
  emptyOrderWorkspace,
  formKey,
  patientKey,
  type OrderForm,
  type OrderWorkspace,
} from '../../components/orders/order-workspace-model';
import { canSaveOrder, matchesOrderPatient } from '../../components/orders/order-patient-identity';
import type { CurrentRecipient } from '../repositories/current-recipient';

type SavedOrder = { recipient: CurrentRecipient | null; form: OrderForm };
type StoredRow = { valuesJson: string };

export const loadOrderWorkspace = async (): Promise<OrderWorkspace | null> => {
  const db = await getDatabase();
  const draft = db.exec({
    sql: 'SELECT values_json AS valuesJson FROM order_workspace WHERE id = 1',
    rowMode: 'object',
    returnValue: 'resultRows',
  }) as StoredRow[];
  const parsed: unknown = draft.length ? JSON.parse(draft[0].valuesJson) : null;
  if (draft.length && !isOrderWorkspace(parsed))
    throw new Error('Не удалось восстановить рабочий бланк. Данные не перезаписаны.');
  const working = isOrderWorkspace(parsed) ? parsed : null;
  const rows = db.exec({
    sql: `SELECT values_json AS valuesJson FROM order_records
      WHERE recipient_id IS NOT NULL ORDER BY updated_at DESC, id DESC`,
    rowMode: 'object',
    returnValue: 'resultRows',
  }) as StoredRow[];
  if (!rows.length) return working;
  const latest = JSON.parse(rows[0].valuesJson) as SavedOrder;
  const state = working
    ? { ...working, forms: { ...working.forms }, dates: { ...working.dates } }
    : emptyOrderWorkspace(latest.recipient);
  for (const row of rows) {
    const { recipient, form } = JSON.parse(row.valuesJson) as SavedOrder;
    if (!recipient || !isOrderForm(form)) continue;
    const key = formKey(recipient, form.patient.date);
    state.forms[key] ??= form;
    state.dates[patientKey(recipient)] ??= form.patient.date;
  }
  if (!working) state.date = latest.form.patient.date;
  return state;
};

export const saveOrderWorkspace = async (state: OrderWorkspace) => {
  const db = await getDatabase();
  db.exec({
    sql: `INSERT INTO order_workspace (id, values_json) VALUES (1, $values)
          ON CONFLICT(id) DO UPDATE SET values_json = excluded.values_json`,
    bind: { $values: JSON.stringify(state) },
  });
};

export const saveOrderRecord = async ({ recipient, form }: SavedOrder) => {
  if (!recipient) throw new Error('Выберите пациента из базы данных.');
  if (!isOrderForm(form) || !canSaveOrder(form, recipient))
    throw new Error('Проверьте пациента и дату назначений.');
  const db = await getDatabase();
  const rows = db.exec({
    sql: 'SELECT full_name AS fullName, profile_json AS profileJson FROM recipients WHERE id = $id',
    bind: { $id: recipient.id },
    rowMode: 'object',
    returnValue: 'resultRows',
  }) as Array<{ fullName: string; profileJson: string }>;
  if (!rows.length) throw new Error('Карточка пациента удалена.');
  const current = {
    id: recipient.id,
    fullName: rows[0].fullName,
    profile: JSON.parse(rows[0].profileJson) as CurrentRecipient['profile'],
  };
  if (!matchesOrderPatient(form, current))
    throw new Error('Данные пациента не совпадают с карточкой в базе.');
  db.exec({
    sql: `INSERT INTO order_records (patient_key, recipient_id, date, values_json, updated_at)
          VALUES ($key, $recipient, $date, $values, $now)
          ON CONFLICT(patient_key, date) DO UPDATE SET
            values_json = excluded.values_json, updated_at = excluded.updated_at
          WHERE order_records.values_json <> excluded.values_json`,
    bind: {
      $key: `recipient:${recipient.id}`,
      $recipient: recipient.id,
      $date: form.patient.date,
      $values: JSON.stringify({ recipient: current, form }),
      $now: Date.now(),
    },
  });
};

export const removeRecipientOrders = (db: SqliteDatabase, id: number) => {
  db.exec({ sql: 'DELETE FROM order_records WHERE recipient_id = $id', bind: { $id: id } });
  const rows = db.exec({
    sql: 'SELECT values_json AS valuesJson FROM order_workspace WHERE id = 1',
    rowMode: 'object',
    returnValue: 'resultRows',
  }) as StoredRow[];
  if (!rows.length) return;
  const state: unknown = JSON.parse(rows[0].valuesJson);
  if (!isOrderWorkspace(state)) return;
  db.exec({
    sql: 'UPDATE order_workspace SET values_json = $values WHERE id = 1',
    bind: { $values: JSON.stringify(forgetOrderRecipient(state, id)) },
  });
};
