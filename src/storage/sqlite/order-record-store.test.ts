import sqlite3InitModule, { type Database, type Sqlite3Static } from '@sqlite.org/sqlite-wasm';
import { afterEach, beforeAll, beforeEach, expect, it, vi } from 'vitest';
import { createRecipient } from './recipient-create-store';
import { getRecipientById } from './recipient-store';
import { listOrderRecords } from './order-record-list';
import { initializeSchema } from './database-schema';
import { loadOrderWorkspace, saveOrderRecord, saveOrderWorkspace } from './order-record-store';
import {
  activeOrder,
  changeOrderPatient,
  emptyOrderForm,
  emptyOrderWorkspace,
} from '../../components/orders/order-workspace-model';

const state = vi.hoisted(() => ({ db: null as Database | null }));
vi.mock('./database', () => ({ getDatabase: async () => state.db }));
let sqlite3: Sqlite3Static;
beforeAll(async () => {
  sqlite3 = await sqlite3InitModule();
});
beforeEach(() => {
  state.db = new sqlite3.oo1.DB(':memory:');
  initializeSchema(state.db);
});
afterEach(() => {
  state.db?.close();
  vi.restoreAllMocks();
});

it('upserts by patient and date and restores the most recently saved form', async () => {
  vi.spyOn(Date, 'now').mockReturnValue(1000);
  const first = emptyOrderForm(null, '2026-12-11');
  first.patient.fullName = 'Тестовый пациент';
  first.patient.medicalRecordNumber = '123';
  await saveOrderRecord({ recipient: null, form: first });
  const second = { ...first, patient: { ...first.patient, date: '2026-12-12' } };
  vi.mocked(Date.now).mockReturnValue(2000);
  await saveOrderRecord({ recipient: null, form: second });
  vi.mocked(Date.now).mockReturnValue(3000);
  first.patient.diagnosis = 'Уточнённый диагноз';
  await saveOrderRecord({ recipient: null, form: first });
  const restored = await loadOrderWorkspace();
  expect(restored).not.toBeNull();
  expect(restored?.date).toBe('2026-12-11');
  expect(activeOrder(restored!).patient.diagnosis).toBe('Уточнённый диагноз');
  expect(Object.keys(restored!.forms)).toHaveLength(2);
  const earlier = changeOrderPatient(restored!, 'date', '2026-12-12');
  expect(activeOrder(earlier).patient.diagnosis).toBe('');
});

it('prioritizes the unsaved working form and rejects anonymous or undated archives', async () => {
  const empty = emptyOrderForm(null);
  await expect(saveOrderRecord({ recipient: null, form: empty })).rejects.toThrow();
  let workspace = emptyOrderWorkspace(null);
  workspace = changeOrderPatient(workspace, 'fullName', 'Черновик');
  await saveOrderWorkspace(workspace);
  expect(await loadOrderWorkspace()).toEqual(workspace);
});

it('lists and counts saved orders only for the selected patient, newest date first', async () => {
  const first = await createRecipient('Пациент А');
  const second = await createRecipient('Пациент Б');
  for (const date of ['2026-12-16', '2026-12-14']) {
    await saveOrderRecord({ recipient: first, form: emptyOrderForm(first, date) });
  }
  await saveOrderRecord({
    recipient: second,
    form: emptyOrderForm(second, '2026-12-15'),
  });
  const records = await listOrderRecords(first.id);
  expect(records.map(({ form }) => form.patient.date)).toEqual(['2026-12-16', '2026-12-14']);
  expect(records.every(({ recipientId }) => recipientId === first.id)).toBe(true);
  expect((await getRecipientById(first.id)).orderCount).toBe(2);
  expect((await getRecipientById(second.id)).orderCount).toBe(1);
});
