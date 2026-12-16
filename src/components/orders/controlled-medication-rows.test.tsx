// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { PropsWithChildren } from 'react';
import { BlankForm } from '../blank-form';
import { selectTestOrderPatient } from './order-test-patient';
import {
  CONTROLLED_MEDICATION_ROW_COUNT,
  controlledMedicationGroupId,
  controlledMedicationTitle,
} from './controlled-medication-model';

vi.mock('../modal/modal', () => ({
  default: ({
    title,
    onClose,
    children,
  }: PropsWithChildren<{ title: string; onClose: () => void }>) => (
    <div role="dialog" aria-label={title}>
      <button onClick={onClose}>Закрыть</button>
      {children}
    </div>
  ),
}));
vi.mock('../../storage/repositories/saved-options', () => ({
  loadSavedOptions: vi.fn(async () => []),
  subscribeSavedOptions: () => () => undefined,
}));

beforeEach(selectTestOrderPatient);

afterEach(() => {
  cleanup();
  window.sessionStorage.clear();
  window.localStorage.clear();
});
const row = (index: number) =>
  document.querySelector<HTMLTableRowElement>(
    `[data-cell-group="${controlledMedicationGroupId(index)}"]`,
  )!;
const close = () => fireEvent.click(screen.getByRole('button', { name: 'Закрыть' }));
const open = async (index: number) => {
  await act(async () => {
    fireEvent.click(row(index).cells[3]);
  });
  return screen.getByRole('dialog', { name: controlledMedicationTitle(index) });
};
const field = (dialog: HTMLElement, name: string) =>
  dialog.querySelector<HTMLInputElement | HTMLTextAreaElement>(`[name="${name}"]`)!;

it('highlights only one controlled medication row and opens all rows', async () => {
  render(<BlankForm page="orders" />);
  fireEvent.mouseOver(row(4).cells[2]);
  expect([...document.querySelectorAll('[data-group-highlight]')]).toEqual([row(4)]);
  fireEvent.mouseOver(row(12).cells[5]);
  expect([...document.querySelectorAll('[data-group-highlight]')]).toEqual([row(12)]);
  for (let index = 0; index < CONTROLLED_MEDICATION_ROW_COUNT; index++) {
    expect(await open(index)).toBeTruthy();
    close();
  }
}, 60000);

it('renders row values, isolates other rows and restores saved data', async () => {
  const view = render(<BlankForm page="orders" />);
  const dialog = await open(3);
  const values = {
    date: '11.12.2026',
    time: '10:25',
    medication: 'Тестовый препарат 1 мг',
    administrationRoute: 'внутривенно болюсно',
    prescriber: 'Иванов И. И.',
    administrator: 'Петров П. П.',
    notes: 'Примечание',
  };
  for (const [name, value] of Object.entries(values)) {
    fireEvent.change(field(dialog, name), { target: { value } });
  }
  close();
  expect([...row(3).cells].map((cell) => cell.textContent)).toEqual([
    '4',
    ...Object.values(values),
  ]);
  const next = await open(4);
  expect(field(next, 'medication').value).toBe('');
  close();
  view.unmount();
  render(<BlankForm page="orders" />);
  const restored = await open(3);
  expect(field(restored, 'medication').value).toBe(values.medication);
  expect(field(restored, 'time').value).toBe(values.time);
  expect(within(restored).getByRole('textbox', { name: 'Способ введения' })).toBeTruthy();
}, 30000);
