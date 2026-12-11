import { getDatabase, type SqliteDatabase } from './database';
import { isOrderWorkspace } from '../../components/orders/order-workspace-validation';
import { forgetOrderRecipient } from '../../components/orders/order-workspace-recipient';
import {
  archivePatientKey,
  canSaveOrder,
  emptyOrderWorkspace,
  formKey,
  patientKey,
  type OrderForm,
  type OrderWorkspace,
} from '../../components/orders/order-workspace-model';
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
  if (draft.length) {
    const parsed: unknown = JSON.parse(draft[0].valuesJson);
    if (isOrderWorkspace(parsed)) return parsed;
  }
  const rows = db.exec({
    sql: 'SELECT values_json AS valuesJson FROM order_records ORDER BY updated_at DESC, id DESC',
    rowMode: 'object',
    returnValue: 'resultRows',
  }) as StoredRow[];
  if (!rows.length) return null;
  const latest = JSON.parse(rows[0].valuesJson) as SavedOrder;
  const state = emptyOrderWorkspace(latest.recipient);
  const latestKey = archivePatientKey(latest.form, latest.recipient);
  for (const row of rows) {
    const { recipient, form } = JSON.parse(row.valuesJson) as SavedOrder;
    if (!recipient && archivePatientKey(form, recipient) !== latestKey) continue;
    const key = formKey(recipient, form.patient.date);
    state.forms[key] ??= form;
    state.dates[patientKey(recipient)] ??= form.patient.date;
  }
  state.date = latest.form.patient.date;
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
  if (!canSaveOrder(form, recipient)) throw new Error('Укажите пациента и дату назначений.');
  const db = await getDatabase();
  if (recipient) {
    const exists = db.exec({
      sql: 'SELECT id FROM recipients WHERE id = $id',
      bind: { $id: recipient.id },
      rowMode: 'array',
      returnValue: 'resultRows',
    });
    if (!exists.length) throw new Error('Карточка пациента удалена.');
  }
  db.exec({
    sql: `INSERT INTO order_records (patient_key, recipient_id, date, values_json, updated_at)
          VALUES ($key, $recipient, $date, $values, $now)
          ON CONFLICT(patient_key, date) DO UPDATE SET
            values_json = excluded.values_json, updated_at = excluded.updated_at`,
    bind: {
      $key: archivePatientKey(form, recipient),
      $recipient: recipient?.id ?? null,
      $date: form.patient.date,
      $values: JSON.stringify({ recipient, form }),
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
