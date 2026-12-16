// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { PropsWithChildren } from 'react';
import { BlankForm } from '../blank-form';
import { PrescriptionModal } from './prescription-modal';
import { selectTestOrderPatient } from './order-test-patient';
import {
  hours,
  PRESCRIPTION_ROW_COUNT,
  prescriptionGroupId,
  prescriptionRowTitle,
} from './prescription-model';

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
  document.querySelector(`th[data-cell-group="${prescriptionGroupId(index)}"]`)!.closest('tr')!;
const close = () => fireEvent.click(screen.getByRole('button', { name: 'Закрыть' }));
const fieldLabel = 'Наименование препарата и дозировка';
const open = async (index: number) => {
  await act(async () => {
    fireEvent.click(row(index).cells[0]);
  });
  return screen.getByRole('dialog', { name: prescriptionRowTitle(index) });
};

it('highlights only the prescription name cell and opens every row independently', async () => {
  render(<BlankForm page="orders" />);
  fireEvent.mouseOver(row(4).cells[0]);
  expect([...document.querySelectorAll('[data-group-highlight]')]).toEqual([row(4).cells[0]]);
  fireEvent.mouseOver(row(4).cells[8]);
  expect(document.querySelector('[data-group-highlight]')).toBeNull();
  fireEvent.click(row(4).cells[8]);
  expect(screen.queryByRole('dialog')).toBeNull();
  fireEvent.mouseOver(row(5).cells[0]);
  expect([...document.querySelectorAll('[data-group-highlight]')]).toEqual([row(5).cells[0]]);
  for (let index = 0; index < PRESCRIPTION_ROW_COUNT; index++) {
    expect(await open(index)).toBeTruthy();
    close();
  }
}, 60000);

const editRow = async (index: number) => {
  const view = render(<BlankForm page="orders" />);
  const dialog = within(await open(index));
  const medication = dialog.getByRole('textbox', { name: fieldLabel });
  fireEvent.change(medication, { target: { value: 'Препарат А' } });
  expect(dialog.queryByRole('textbox', { name: 'Способ введения' })).toBeNull();
  const times = within(dialog.getByRole('group', { name: 'Время введения' }));
  expect(times.getAllByRole('button').map((button) => button.textContent)).toEqual(
    hours.map((hour) => (hour === '00' ? '24' : hour) + ':00'),
  );
  expect(
    times
      .getAllByRole('button')
      .filter((button) => button.dataset.frequent === 'true')
      .map((button) => button.textContent),
  ).toEqual(['10:00', '12:00', '14:00', '18:00', '22:00', '24:00', '02:00', '06:00']);
  fireEvent.click(times.getByRole('button', { name: '24:00' }));
  fireEvent.click(times.getByRole('button', { name: '08:00' }));
  fireEvent.click(times.getByRole('button', { name: '07:00' }));
  fireEvent.click(times.getByRole('button', { name: '08:00' }));
  expect(times.getByRole('button', { name: '08:00' }).getAttribute('aria-pressed')).toBe('false');
  close();
  expect(row(index).cells[0].textContent).toContain('Препарат А');
  expect(row(index).cells[24].textContent).toBe('н');
  expect(row(index).cells[17].textContent).toBe('н');
  expect(row(index).cells[1].textContent).toBe('');
  const direct = row(index).cells[3];
  expect(direct.dataset.prescriptionHour).toBe('10');
  fireEvent.mouseOver(direct);
  expect(document.querySelector('[data-group-highlight]')).toBeNull();
  fireEvent.click(direct);
  expect(direct.textContent).toBe('н');
  expect(screen.queryByRole('dialog')).toBeNull();
  fireEvent.keyDown(direct, { key: 'Enter' });
  expect(direct.textContent).toBe('');
  fireEvent.click(direct);
  expect(direct.textContent).toBe('н');
  const empty = row(index + 1).cells[3];
  expect(empty.dataset.prescriptionHour).toBeUndefined();
  fireEvent.click(empty);
  expect(empty.textContent).toBe('');
  expect(screen.queryByRole('dialog')).toBeNull();
  const other = within(await open(index + 1));
  expect((other.getByRole('textbox', { name: fieldLabel }) as HTMLInputElement).value).toBe('');
  expect(other.getByRole('button', { name: '07:00' }).getAttribute('aria-pressed')).toBe('false');
  close();
  expect(row((index + 18) % PRESCRIPTION_ROW_COUNT).cells[17].textContent).toBe('');
  view.unmount();
  render(<BlankForm page="orders" />);
  const restored = within(await open(index));
  expect((restored.getByRole('textbox', { name: fieldLabel }) as HTMLInputElement).value).toBe(
    'Препарат А',
  );
  expect(restored.queryByRole('textbox', { name: 'Способ введения' })).toBeNull();
  expect(restored.getByRole('button', { name: '10:00' }).getAttribute('aria-pressed')).toBe('true');
  expect(restored.getByRole('button', { name: '07:00' }).getAttribute('aria-pressed')).toBe('true');
  expect(restored.getByRole('button', { name: '24:00' }).getAttribute('aria-pressed')).toBe('true');
};
it.each([0, 18, 23])('edits row %i', editRow, 30000);

it('preserves a legacy route in the editable prescription text without duplication', () => {
  const change = vi.fn();
  render(
    <PrescriptionModal
      row={0}
      value={{ medication: 'Препарат А', route: 'внутрь', hours: ['10'] }}
      onChange={change}
      onClose={() => undefined}
    />,
  );
  const field = screen.getByRole('textbox', { name: fieldLabel }) as HTMLInputElement;
  expect(field.value).toBe('Препарат А внутрь');
  expect(screen.queryByRole('textbox', { name: 'Способ введения' })).toBeNull();
  fireEvent.change(field, { target: { value: 'Препарат А 1 мг внутрь' } });
  expect(change).toHaveBeenCalledWith({ medication: 'Препарат А 1 мг внутрь', route: '' });
});
