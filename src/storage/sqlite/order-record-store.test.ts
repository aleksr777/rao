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

it('round trips the complete three-page order and updates the same dated archive entry', async () => {
  const patient = await createRecipient('Тестовый пациент', { medicalRecordNumber: '123' });
  const form = emptyOrderForm(patient, '2026-12-16');
  form.patient.diagnosis = 'Тестовый диагноз';
  form.patient.admissionDate = '2026-12-15';
  form.patient.weight = '70';
  form.prescriptions[0] = { medication: 'Препарат А', route: 'внутрь', hours: ['10', '00'] };
  form.prescriptions[18] = { medication: 'Дозатор А', route: '', hours: ['08'] };
  form.prescriptions[23] = { medication: 'Инфузия А', route: '', hours: ['12'] };
  form.investigations = { 'lab:0:0': '2026-12-16', 'lab:1:0': '09:30', 'lab:2:0': '+' };
  form.controlled[0] = {
    ...form.controlled[0],
    date: '2026-12-16',
    time: '10:00',
    medication: 'Тестовое назначение',
    route: 'внутривенно болюсно',
    prescriber: 'Врач',
    administrator: 'Исполнитель',
    notes: 'Примечание',
  };
  await saveOrderRecord({ recipient: patient, form });
  const [original] = await listOrderRecords(patient.id);
  expect(original.form).toEqual(form);
  form.patient.diagnosis = 'Уточнённый диагноз';
  await saveOrderRecord({ recipient: patient, form });
  const records = await listOrderRecords(patient.id);
  expect(records).toHaveLength(1);
  expect(records[0].id).toBe(original.id);
  expect(records[0].form).toEqual(form);
  const restored = await loadOrderWorkspace();
  expect(activeOrder(restored!)).toEqual(form);
});
